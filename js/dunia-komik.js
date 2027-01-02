/* =====================================================================
 * DUNIA KOMIK — First-Person POV Comic Cutscene Engine (non-3D)
 * Menggunakan aset peta asli web (./assets/dunia/sendagi/*.webp).
 * Setiap kosakata di dalam balon komik bisa diklik -> lihat arti + TTS
 * + simpan ke "Hafalan Komik" (terpisah dari hafalan utama).
 * ===================================================================== */
const K_HAFAL = "shirose-dunia-komik-hafalan";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function loadHafal() {
  try { return JSON.parse(localStorage.getItem(K_HAFAL) || "[]"); } catch { return []; }
}
function saveHafal(list) {
  try { localStorage.setItem(K_HAFAL, JSON.stringify(list)); } catch {}
}
function speakJp(text) {
  try {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text || ""));
    u.lang = "ja-JP"; u.rate = 0.92;
    const vs = window.speechSynthesis.getVoices().filter(v => (v.lang || "").toLowerCase().startsWith("ja"));
    if (vs[0]) u.voice = vs[0];
    window.speechSynthesis.speak(u);
  } catch {}
}

/* Daftar cutscene komik POV first-person untuk semua peta utama */
export const CERITA_KOMIK = {
  // 1. Tur Kedatangan Utama: Haneda -> Tokyo Tower -> Sendagi -> Chiyoda Line -> 9 Kota
  arrival: [
    {
      peta: "haneda",
      judul: "✈️ Bandara Haneda (羽田空港)",
      pov: "Sudut Pandangmu: Di luar pintu kedatangan, Kak Nisa (TSK) menunggumu di dekat mobil.",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "シートベルトを締めてくださいね。これから千駄木のアパートへ行きましょう。",
      id: "Tolong kencangkan sabuk pengaman ya. Sekarang kita berangkat ke apartemen di Sendagi.",
      jawab: "はい、締めました！",
      rute: "M 72 78 Q 52 66 30 82",
      pins: [
        { x: 72, y: 78, ico: "✈️", lbl: "Haneda", c: "#0284c7" },
        { x: 30, y: 82, ico: "🚗", lbl: "Mobil TSK", c: "#16a34a" }
      ],
      kata: [
        ["シートベルト", "しーとべると", "sabuk pengaman"],
        ["締める", "しめる", "mengencangkan / memakai (sabuk)"],
        ["登録支援機関", "とうろくしえんきかん", "TSK (lembaga pendukung SSW)"],
        ["アパート", "あぱーと", "apartemen"]
      ]
    },
    {
      peta: "tokyotower",
      judul: "🗼 Melewati Tokyo Tower (東京タワー)",
      pov: "Sudut Pandangmu: Dari jendela kiri mobil, menara merah Tokyo Tower terlihat menjulang.",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "左に見えるのが東京タワーですよ。日本でも車は左側を走ります。",
      id: "Yang terlihat di sebelah kiri itu Tokyo Tower ya. Di Jepang pun mobil melaju di jalur kiri.",
      jawab: "わあ、本当にきれいですね！",
      rute: "M 22 82 Q 50 70 78 82",
      pins: [
        { x: 50, y: 34, ico: "🗼", lbl: "Tokyo Tower", c: "#e11d48" },
        { x: 22, y: 82, ico: "🚗", lbl: "Dari Haneda", c: "#0284c7" },
        { x: 78, y: 82, ico: "🏠", lbl: "Ke Sendagi", c: "#16a34a" }
      ],
      kata: [
        ["左", "ひだり", "kiri"],
        ["見える", "みえる", "terlihat"],
        ["左側", "ひだりがわ", "sisi kiri / jalur kiri"],
        ["走る", "はしる", "melaju / berjalan (kendaraan)"]
      ]
    },
    {
      peta: "kerajaan",
      judul: "🏠 Selamat Datang di Sendagi! (千駄木)",
      pov: "Sudut Pandangmu: Mobil berhenti tepat di depan Shirose House di kota Sendagi.",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "ここが千駄木です。コンビニや病院、図書館もあって生活しやすいですよ。",
      id: "Ini Sendagi. Ada konbini, klinik, dan perpustakaan juga jadi nyaman untuk tinggal.",
      jawab: "すごく便利ですね！",
      pins: [
        { x: 67, y: 50, ico: "🏠", lbl: "Shirose House", c: "#16a34a" },
        { x: 21, y: 82, ico: "🏪", lbl: "Shirose Mart", c: "#0284c7" },
        { x: 33, y: 82, ico: "🏥", lbl: "Klinik", c: "#dc2626" },
        { x: 7,  y: 73, ico: "🚌", lbl: "Halte Bus", c: "#d97706" },
        { x: 27, y: 54, ico: "🏫", lbl: "Akademi", c: "#4f46e5" },
        { x: 56, y: 22, ico: "📚", lbl: "Perpustakaan", c: "#0d9488" },
        { x: 93, y: 50, ico: "🎮", lbl: "Bar Shirose", c: "#7c3aed" }
      ],
      kata: [
        ["千駄木", "せんだぎ", "Sendagi (nama kawasan di Tokyo)"],
        ["病院", "びょういん", "rumah sakit / klinik"],
        ["図書館", "としょかん", "perpustakaan"],
        ["生活しやすい", "せいかつしやすい", "nyaman untuk ditinggali"]
      ]
    },
    {
      peta: "nezu",
      judul: "🚇 Akses Kereta: Chiyoda Line (千代田線)",
      pov: "Sudut Pandangmu: Dari pinggir Sendagi, Kak Nisa menunjuk arah Stasiun Sendagi & Nezu.",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "千代田線で根津、湯島、新御茶ノ水、大手町・東京まで一本で行けます。",
      id: "Dengan jalur Chiyoda Line, kamu bisa langsung ke Nezu, Yushima, Shin-Ochanomizu, sampai Otemachi/Tokyo.",
      jawab: "分かりました。覚えておきます。",
      rute: "M 14 56 L 86 56",
      pins: [
        { x: 14, y: 56, ico: "🚇", lbl: "千駄木 Sendagi", c: "#059669" },
        { x: 32, y: 56, ico: "🚇", lbl: "根津 Nezu", c: "#059669" },
        { x: 50, y: 56, ico: "🚇", lbl: "湯島 Yushima", c: "#059669" },
        { x: 68, y: 56, ico: "🚇", lbl: "新御茶ノ水", c: "#059669" },
        { x: 86, y: 56, ico: "🏢", lbl: "大手町・東京", c: "#1d4ed8" }
      ],
      kata: [
        ["千代田線", "ちよだせん", "jalur kereta bawah tanah Chiyoda Line"],
        ["電車", "でんしゃ", "kereta"],
        ["一本", "いっぽん", "langsung (tanpa transit)"],
        ["駅", "えき", "stasiun"]
      ]
    },
    {
      peta: "ueno",
      judul: "🚌 Halte Bus & 9 Kota Tujuan",
      pov: "Sudut Pandangmu: Kamu melihat papan rute bus menuju sekolah, wisata, & pelabuhan SSW.",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "バスに乗れば、学校や上野、浅草、秋葉原、渋谷、新宿、特定技能の島にも行けますよ。",
      id: "Kalau naik bus, kamu bisa ke sekolah, Ueno, Asakusa, Akihabara, Shibuya, Shinjuku, dan pulau kerja SSW!",
      jawab: "たくさん行けますね！",
      pins: [
        { x: 20, y: 28, ico: "🏫", lbl: "Sekolah Shirose", c: "#4f46e5" },
        { x: 50, y: 24, ico: "🌸", lbl: "Ueno", c: "#ec4899" },
        { x: 80, y: 28, ico: "🏮", lbl: "Asakusa", c: "#dc2626" },
        { x: 18, y: 54, ico: "🎮", lbl: "Akihabara", c: "#7c3aed" },
        { x: 50, y: 52, ico: "🗼", lbl: "Tokyo Tower", c: "#e11d48" },
        { x: 82, y: 54, ico: "✈️", lbl: "Haneda", c: "#0284c7" },
        { x: 22, y: 78, ico: "🚦", lbl: "Shibuya", c: "#d97706" },
        { x: 50, y: 80, ico: "🌃", lbl: "Shinjuku", c: "#0f766e" },
        { x: 80, y: 78, ico: "⛵", lbl: "Pelabuhan SSW", c: "#1d4ed8" }
      ],
      kata: [
        ["乗る", "のる", "naik (kendaraan)"],
        ["観光地", "かんこうち", "tempat wisata"],
        ["特定技能", "とくていぎのう", "SSW (Specified Skilled Worker)"],
        ["島", "しま", "pulau"]
      ]
    }
  ],
  kerajaan: [
    {
      peta: "kerajaan", judul: "🏠 Mengenal Shirose Sendagi",
      pov: "Sudut Pandangmu: Kamu berdiri di pusat jalan Sendagi melihat semua bangunan sekitar.",
      pembicara: "Kak Nisa (TSK)",
      jp: "左下がコンビニと病院、真ん中に図書館とカフェ、右にゲームバーがあります。",
      id: "Kiri bawah ada konbini dan klinik, di tengah ada perpustakaan dan kafe, di kanan ada bar game.",
      jawab: "ありがとう、よく分かりました！",
      pins: [
        { x: 67, y: 50, ico: "🏠", lbl: "Shirose House", c: "#16a34a" },
        { x: 21, y: 82, ico: "🏪", lbl: "Shirose Mart", c: "#0284c7" },
        { x: 33, y: 82, ico: "🏥", lbl: "Klinik", c: "#dc2626" },
        { x: 56, y: 22, ico: "📚", lbl: "Perpustakaan", c: "#0d9488" },
        { x: 93, y: 50, ico: "🎮", lbl: "Bar Shirose", c: "#7c3aed" }
      ],
      kata: [
        ["左下", "ひだりした", "kiri bawah"],
        ["真ん中", "まんなか", "tengah"],
        ["カフェ", "かふぇ", "kafe"],
        ["コンビニ", "こんびに", "minimarket 24 jam"]
      ]
    }
  ],
  nezu: [
    {
      peta: "nezu", judul: "⛩️ Nezu & Jalur Chiyoda Line",
      pov: "Sudut Pandangmu: Kamu berjalan dari Sendagi ke kawasan tradisional Nezu.",
      pembicara: "Warga Nezu",
      jp: "根津神社はつつじがきれいで、千駄木から歩いてすぐです。",
      id: "Kuil Nezu terkenal dengan bunga tsutsuji yang indah, dan dekat jalan kaki dari Sendagi.",
      jawab: "ぜひ見に行きます！",
      pins: [{ x: 50, y: 40, ico: "⛩️", lbl: "Kuil Nezu", c: "#dc2626" }, { x: 20, y: 74, ico: "🚇", lbl: "Stasiun Nezu", c: "#059669" }],
      kata: [
        ["神社", "じんじゃ", "kuil Shinto"],
        ["歩いてすぐ", "あるいてすぐ", "dekat dengan jalan kaki"],
        ["きれい", "きれい", "indah / bersih"]
      ]
    }
  ],
  ueno: [
    {
      peta: "ueno", judul: "🌸 Taman Ueno & Kolam Shinobazu",
      pov: "Sudut Pandangmu: Angin sepoi-sepoi bertiup di tepi kolam Shinobazu yang luas.",
      pembicara: "Pemandu Wisata",
      jp: "春は桜が満開になります。不忍池のまわりを散歩するのがおすすめです。",
      id: "Musim semi sakuranya mekar penuh. Jalan-jalan santai di sekitar kolam Shinobazu sangat direkomendasikan.",
      jawab: "写真を撮りたいです！",
      pins: [{ x: 57, y: 40, ico: "🌸", lbl: "Taman Ueno", c: "#ec4899" }, { x: 34, y: 78, ico: "🦆", lbl: "Kolam Shinobazu", c: "#0284c7" }],
      kata: [
        ["桜", "さくら", "bunga sakura"],
        ["満開", "まんかい", "mekar penuh"],
        ["散歩", "さんぽ", "jalan-jalan santai"],
        ["おすすめ", "おすすめ", "rekomendasi"]
      ]
    }
  ],
  asakusa: [
    {
      peta: "asakusa", judul: "🏮 Asakusa & Kuil Sensoji",
      pov: "Sudut Pandangmu: Lentera merah raksasa Kaminarimon berdiri tepat di depan matamu.",
      pembicara: "Pemandu Asakusa",
      jp: "雷門をくぐって仲見世通りを進むと、浅草寺の本堂があります。",
      id: "Kalau melewati gerbang Kaminarimon dan menyusuri Nakamise-dori, ada bangunan utama Kuil Sensoji.",
      jawab: "お土産を買いたいです！",
      pins: [{ x: 50, y: 66, ico: "🏮", lbl: "Kaminarimon", c: "#dc2626" }, { x: 50, y: 30, ico: "🙏", lbl: "Kuil Sensoji", c: "#b45309" }],
      kata: [
        ["雷門", "かみなりもん", "gerbang Kaminarimon"],
        ["本堂", "ほんどう", "bangunan utama kuil"],
        ["お土産", "おみやげ", "oleh-oleh"]
      ]
    }
  ],
  akihabara: [
    {
      peta: "akihabara", judul: "🎮 Akihabara · Kota Elektronik",
      pov: "Sudut Pandangmu: Layar neon anime dan toko elektronik memenuhi kiri dan kanan jalan.",
      pembicara: "Teman Jepang",
      jp: "ここは電気街です。パソコンやゲーム、アニメのグッズがたくさんありますよ。",
      id: "Ini distrik elektronik. Banyak komputer, game, dan barang-barang anime di sini.",
      jawab: "ワクワクしますね！",
      pins: [{ x: 50, y: 45, ico: "🎮", lbl: "Distrik Game & Anime", c: "#7c3aed" }],
      kata: [
        ["電気街", "でんきがい", "distrik elektronik"],
        ["グッズ", "ぐっず", "pernak-pernik / merchandise"],
        ["たくさん", "たくさん", "banyak"]
      ]
    }
  ],
  shibuya: [
    {
      peta: "shibuya", judul: "🚦 Shibuya · Persimpangan Terbesar",
      pov: "Sudut Pandangmu: Lampu pejalan kaki berubah hijau, ratusan orang menyeberang serempak.",
      pembicara: "Teman Jepang",
      jp: "青信号になったら、みんな一斉にスクランブル交差点を渡ります。",
      id: "Begitu lampu hijau menyala, semua orang menyeberangi perempatan scramble bersama-sama.",
      jawab: "すごい人の数ですね！",
      pins: [{ x: 50, y: 55, ico: "🚦", lbl: "Scramble Crossing", c: "#d97706" }],
      kata: [
        ["青信号", "あおしんごう", "lampu hijau"],
        ["交差点", "こうさてん", "persimpangan jalan"],
        ["渡る", "わたる", "menyeberang"]
      ]
    }
  ],
  shinjuku: [
    {
      peta: "shinjuku", judul: "🌃 Shinjuku · Pusat Kota Tokyo",
      pov: "Sudut Pandangmu: Gedung-gedung pencakar langit menjulang di depan stasiun tersibuk di dunia.",
      pembicara: "Teman Jepang",
      jp: "新宿駅は出口が多いので、迷わないように案内板を確認しましょう。",
      id: "Stasiun Shinjuku banyak pintu keluarnya, jadi cek papan petunjuk supaya tidak tersesat.",
      jawab: "気をつけます！",
      pins: [{ x: 50, y: 42, ico: "🌃", lbl: "Gedung Shinjuku", c: "#0f766e" }],
      kata: [
        ["出口", "でぐち", "pintu keluar"],
        ["迷う", "まよう", "tersesat / bingung"],
        ["案内板", "あんないばん", "papan petunjuk"]
      ]
    }
  ],
  pelabuhan: [
    {
      peta: "pelabuhan", judul: "⛵ Pelabuhan · 20 Pulau SSW",
      pov: "Sudut Pandangmu: Di dermaga biru, 20 kapal berjajar siap membawamu ke pulau bidang kerjamu.",
      pembicara: "Kak Nisa (TSK)",
      jp: "自分の仕事に合う船に乗って、特定技能の島で勉強しましょう。",
      id: "Naiki kapal yang sesuai bidang kerjamu untuk belajar di pulau SSW!",
      jawab: "頑張ります！",
      pins: [{ x: 50, y: 60, ico: "⛵", lbl: "20 Kapal SSW", c: "#1d4ed8" }],
      kata: [
        ["船", "ふね", "kapal"],
        ["港", "みなと", "pelabuhan"],
        ["頑張る", "がんばる", "berusaha keras / semangat"]
      ]
    }
  ],
  sekolah: [
    {
      peta: "sekolah", judul: "🏫 Sekolah Shirose (Hakusan)",
      pov: "Sudut Pandangmu: Kamu berdiri di depan gerbang kayu era Meiji Sekolah Shirose.",
      pembicara: "Guru Shirose",
      jp: "この学校では、ひらがなからＮ１、面接の練習まで全部できます。",
      id: "Di sekolah ini kamu bisa belajar semuanya dari Hiragana sampai N1 dan latihan wawancara kerja.",
      jawab: "よろしくお願いします！",
      pins: [{ x: 50, y: 45, ico: "🏫", lbl: "Aula & Kelas N5–N1", c: "#4f46e5" }],
      kata: [
        ["学校", "がっこう", "sekolah"],
        ["面接", "めんせつ", "wawancara kerja"],
        ["練習", "れんしゅう", "latihan"]
      ]
    }
  ],
  konbini: [
    {
      peta: "konbini", judul: "🏪 Shirose Mart (Konbini)",
      pov: "Sudut Pandangmu: Pintu otomatis berbunyi, rak makanan dan kasir terlihat rapi di depan.",
      pembicara: "Staf Konbini",
      jp: "いらっしゃいませ！お弁当は温めますか？袋はいりますか？",
      id: "Selamat datang! Apakah bentonya mau dihangatkan? Perlu kantong plastik?",
      jawab: "はい、温めてください。",
      pins: [{ x: 50, y: 46, ico: "🏪", lbl: "Kasir & Bento", c: "#0284c7" }],
      kata: [
        ["お弁当", "おべんとう", "nasi kotak / bento"],
        ["温める", "あたためる", "menghangatkan"],
        ["袋", "ふくろ", "kantong plastik"]
      ]
    }
  ],
  klinik: [
    {
      peta: "klinik", judul: "🏥 Klinik Sendagi",
      pov: "Sudut Pandangmu: Kamu berada di depan loket resepsionis klinik yang bersih.",
      pembicara: "Resepsionis Klinik",
      jp: "在留カードと保険証を受付に出してください。",
      id: "Tolong serahkan Kartu Zairyu dan kartu asuransi di meja resepsionis.",
      jawab: "はい、どうぞ。",
      pins: [{ x: 50, y: 46, ico: "🏥", lbl: "Resepsionis", c: "#dc2626" }],
      kata: [
        ["在留カード", "ざいりゅうかーど", "kartu izin tinggal Jepang"],
        ["保険証", "ほけんしょう", "kartu asuransi kesehatan"],
        ["受付", "うけつけ", "meja resepsionis"]
      ]
    }
  ],
  kamar: [
    {
      peta: "kamar", judul: "🔑 Kamarmu di Shirose House",
      pov: "Sudut Pandangmu: Kamar baru yang rapi di Sendagi — rumah pertamamu di Jepang!",
      pembicara: "Kak Nisa (TSK)",
      jp: "靴は玄関で脱いでください。ゴミは分別して朝に出します。",
      id: "Tolong lepas sepatu di genkan. Sampah dipilah dan dibuang pada pagi hari.",
      jawab: "はい、気をつけます。",
      pins: [{ x: 50, y: 50, ico: "🔑", lbl: "Shirose House", c: "#16a34a" }],
      kata: [
        ["玄関", "げんかん", "area masuk / teras sepatu"],
        ["脱ぐ", "ぬぐ", "melepas (sepatu/pakaian)"],
        ["分別", "ぶんべつ", "memilah (sampah)"]
      ]
    },
    {
      peta: "kamar", judul: "🏠 Fasilitas di Dalam Rumah",
      pov: "Sudut Pandangmu: Kak Nisa menunjukkan kasur, dapur, mesin cuci, tempat sampah & Wi-Fi.",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "ベッド、台所、ゴミ箱、ワイファイがあります。火を必ず消してくださいね。",
      id: "Ada kasur, dapur, tempat sampah, dan Wi-Fi. Setelah memasak pastikan matikan api ya.",
      jawab: "ありがとうございます！",
      pins: [
        { x: 24, y: 42, ico: "🛏️", lbl: "Kasur", c: "#0284c7" },
        { x: 74, y: 42, ico: "🍳", lbl: "Dapur", c: "#ea580c" },
        { x: 30, y: 74, ico: "🗑️", lbl: "Pilah Sampah", c: "#16a34a" },
        { x: 72, y: 74, ico: "📶", lbl: "Wi-Fi", c: "#7c3aed" }
      ],
      kata: [
        ["台所", "だいどころ", "dapur"],
        ["ゴミ箱", "ごみばこ", "tempat sampah"],
        ["必ず", "かならず", "pasti / selalu"],
        ["消す", "けす", "mematikan (api/lampu)"]
      ]
    }
  ],
  jalur_ssw: [
    {
      peta: "kerajaan", judul: "💼 Misi: Bekerja (SSW 特定技能)",
      pov: "Sudut Pandangmu: Kak Nisa (TSK) menunjuk Halte Bus & stasiun menuju Pelabuhan SSW.",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "特定技能で働きたいなら、バスか電車で南の港へ行きましょう。",
      id: "Kalau mau bekerja sebagai SSW, ayo naik bus atau kereta ke pelabuhan di selatan!",
      jawab: "港へ行きます！",
      rute: "M 67 50 Q 38 66 8 74",
      pins: [
        { x: 67, y: 50, ico: "🏠", lbl: "Sendagi", c: "#16a34a" },
        { x: 8,  y: 74, ico: "🚌", lbl: "Halte Bus", c: "#d97706" },
        { x: 84, y: 78, ico: "⛵", lbl: "Pelabuhan SSW", c: "#1d4ed8" }
      ],
      kata: [
        ["特定技能", "とくていぎのう", "SSW (pekerja berketerampilan khusus)"],
        ["港", "みなと", "pelabuhan"],
        ["バス", "ばす", "bus"],
        ["電車", "でんしゃ", "kereta"]
      ]
    },
    {
      peta: "pelabuhan", judul: "⛵ 20 Pulau Bidang Kerja SSW",
      pov: "Sudut Pandangmu: Di dermaga biru, 20 kapal siap membawamu ke pulau bidang kerjamu.",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "20種類の仕事の船があります。続きを学ぶにはプランへの登録が必要です。",
      id: "Ada 20 kapal bidang kerja (Kaigo, Restoran, Pabrik, Konstruksi, dll). ⚠️ Untuk membuka semua materi bab, kaiwa kerja & ujian SSW penuh, kamu perlu BERLANGGANAN.",
      jawab: "分かりました！",
      pins: [{ x: 50, y: 55, ico: "⛵", lbl: "20 Kapal SSW (Perlu Langganan)", c: "#1d4ed8" }],
      kata: [
        ["船", "ふね", "kapal"],
        ["教材", "きょうざい", "materi belajar"],
        ["試験練習", "しけんれんしゅう", "latihan ujian"],
        ["登録", "とうろく", "berlangganan / mendaftar"]
      ]
    }
  ],
  jalur_jlpt: [
    {
      peta: "kerajaan", judul: "📚 Misi: Belajar JLPT N5–N1",
      pov: "Sudut Pandangmu: Kak Nisa menunjukkan jalan ke Halte Bus menuju Sekolah Shirose.",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "日本語のＮ５からＮ１まで学ぶなら、バスで白山の学校へ行きましょう。",
      id: "Kalau mau belajar bahasa Jepang N5, N4, N3, N2, sampai N1, ayo naik bus ke Sekolah Shirose!",
      jawab: "学校へ行きます！",
      rute: "M 67 50 Q 38 66 8 74",
      pins: [
        { x: 67, y: 50, ico: "🏠", lbl: "Sendagi", c: "#16a34a" },
        { x: 8,  y: 74, ico: "🚌", lbl: "Halte Bus", c: "#d97706" },
        { x: 30, y: 46, ico: "🏫", lbl: "Sekolah Shirose", c: "#4f46e5" }
      ],
      kata: [
        ["学ぶ", "まなぶ", "mempelajari"],
        ["学校", "がっこう", "sekolah"],
        ["日本語", "にほんご", "bahasa Jepang"]
      ]
    },
    {
      peta: "sekolah", judul: "🏫 Kelas N5 · N4 · N3 · N2 · N1",
      pov: "Sudut Pandangmu: Di aula Sekolah Shirose, pintu kelas N5 sampai N1 berjajar rapi.",
      pembicara: "Guru Shirose",
      jp: "Ｎ５〜Ｎ１・ＪＦＴ・面接が学べます。全部続けるには有料プランが必要です。",
      id: "Kamu bisa belajar N5, N4, N3, N2, N1, JFT & Mensetsu. ⚠️ Untuk lanjut membuka semua level & ujian simulasi lengkap, kamu perlu BERLANGGANAN.",
      jawab: "よろしくお願いします！",
      pins: [
        { x: 20, y: 46, ico: "📘", lbl: "N5–N4", c: "#10b981" },
        { x: 50, y: 46, ico: "📗", lbl: "N3", c: "#8b5cf6" },
        { x: 80, y: 46, ico: "📕", lbl: "N2–N1", c: "#ef4444" }
      ],
      kata: [
        ["会話", "かいわ", "percakapan (kaiwa)"],
        ["面接", "めんせつ", "wawancara kerja"],
        ["全部", "ぜんぶ", "semuanya"],
        ["有料プラン", "ゆうりょうぷらん", "paket berlangganan"]
      ]
    }
  ],
  jalur_jalan: [
    {
      peta: "kerajaan", judul: "🚌 Jalan-jalan Naik Bus dari Sendagi",
      pov: "Sudut Pandangmu: Kak Nisa mengajakmu naik bus dari Sendagi keliling kota Tokyo!",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "今日はバスで渋谷と新宿に行ってみましょう！",
      id: "Hari ini ayo naik bus jalan-jalan ke Shibuya dan Shinjuku!",
      jawab: "はい、行きます！",
      pins: [
        { x: 8,  y: 74, ico: "🚌", lbl: "Halte Bus Sendagi", c: "#d97706" },
        { x: 67, y: 50, ico: "🏠", lbl: "Shirose House", c: "#16a34a" }
      ],
      kata: [
        ["バス停", "ばすてい", "halte bus"],
        ["行ってみる", "いってみる", "mencoba pergi"],
        ["町", "まち", "kota / kawasan"]
      ]
    },
    {
      peta: "shibuya", judul: "🚦 Kota 1: Shibuya (渋谷)",
      pov: "Sudut Pandangmu: Kamu turun di Shibuya — kota anak muda, fashion & Scramble Crossing!",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "渋谷は若者に人気の町です。有名なスクランブル交差点を渡りましょう。",
      id: "Shibuya adalah kota populer anak muda, pusat belanja & kafe. Ayo menyeberang di Scramble Crossing!",
      jawab: "次は新宿ですね！",
      pins: [{ x: 50, y: 55, ico: "🚦", lbl: "Scramble Crossing", c: "#d97706" }],
      kata: [
        ["若者", "わかもの", "anak muda"],
        ["人気", "にんき", "populer / digemari"],
        ["交差点", "こうさてん", "persimpangan jalan"],
        ["渡る", "わたる", "menyeberang"]
      ]
    },
    {
      peta: "shinjuku", judul: "🌃 Kota 2: Shinjuku (新宿)",
      pov: "Sudut Pandangmu: Kamu sampai di Shinjuku — pusat gedung tinggi & stasiun tersibuk di dunia!",
      pembicara: "Kak Nisa (TSK · 登録支援機関)",
      jp: "新宿はビルが多い大きな町です。出口が多いので案内板を見てください。",
      id: "Shinjuku adalah kota besar penuh gedung tinggi. Pintu keluarnya banyak, jadi lihat papan petunjuk ya!",
      jawab: "よく分かりました！",
      pins: [{ x: 50, y: 42, ico: "🌃", lbl: "Gedung Shinjuku", c: "#0f766e" }],
      kata: [
        ["ビル", "びる", "gedung tinggi"],
        ["出口", "でぐち", "pintu keluar"],
        ["案内板", "あんないばん", "papan petunjuk"]
      ]
    }
  ]
};

function ensureCss() {
  if (document.getElementById("dn-km-css")) return;
  const st = document.createElement("style"); st.id = "dn-km-css";
  st.textContent = `
    .dn-km{position:fixed;inset:0;z-index:7100;background:#070b14;display:flex;flex-direction:column;width:100vw;height:100dvh;color:#fff;overflow:hidden;}
    .dn-km-top{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;background:rgba(15,23,42,.95);border-bottom:1px solid rgba(148,163,184,.2);flex:none;}
    .dn-km-top b{font-size:clamp(14px,3.2vw,18px);color:#fff;}
    .dn-km-top small{display:block;font-size:11.5px;color:#94a3b8;}
    .dn-km-panel{position:relative;flex:1 1 auto;min-height:42dvh;overflow:hidden;background:#0f172a;}
    .dn-km-panel img.bg{width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.9) contrast(1.04) saturate(1.12);animation:dnKmZoom 16s ease-in-out infinite alternate;}
    @keyframes dnKmZoom{from{transform:scale(1.16) translate(-1%,0)}to{transform:scale(1.26) translate(1%,-1%)}}
    .dn-km-panel svg.ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}
    .dn-km-route{fill:none;stroke:#fde047;stroke-width:1.2;stroke-dasharray:2.4 1.6;stroke-linecap:round;animation:dnKmDash 1.4s linear infinite;}
    @keyframes dnKmDash{to{stroke-dashoffset:-8}}
    .dn-km-pov{position:absolute;left:10px;right:10px;top:10px;background:rgba(15,23,42,.82);backdrop-filter:blur(4px);border:1.5px solid rgba(255,255,255,.35);border-radius:10px;padding:6px 10px;font-size:12px;color:#e2e8f0;font-weight:700;}
    .dn-km-pin{position:absolute;transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;color:#fff;font-size:clamp(10.5px,2.4vw,12.5px);font-weight:800;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.55);border:1.5px solid #fff;}
    .dn-km-bubble{background:#111827;border-top:3px solid #f472b6;padding:12px 14px calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;flex:none;max-height:48dvh;overflow-y:auto;}
    .dn-km-spk{background:rgba(255,255,255,.96);color:#0f172a;border-radius:14px;padding:10px 12px;border:2px solid #0f172a;box-shadow:3px 3px 0 rgba(244,114,182,.85);}
    .dn-km-spk .who{font-size:11.5px;font-weight:900;color:#be185d;margin-bottom:2px;display:flex;justify-content:space-between;align-items:center;}
    .dn-km-spk .jp{font-size:clamp(15px,3.6vw,18px);font-weight:800;line-height:1.45;}
    .dn-km-spk .id{font-size:12.5px;color:#475569;margin-top:3px;}
    .dn-km-words{display:flex;flex-wrap:wrap;gap:6px;}
    .dn-km-w{display:inline-flex;align-items:center;gap:4px;background:rgba(34,211,238,.14);border:1px solid rgba(34,211,238,.45);color:#fff;border-radius:999px;padding:4px 10px;font-size:12.5px;font-weight:700;cursor:pointer;}
    .dn-km-w.sv{background:rgba(245,158,11,.22);border-color:#f59e0b;color:#fde68a;}
    .dn-km-foot{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;}
    .dn-km-dots{display:flex;gap:5px;} .dn-km-dots i{width:8px;height:8px;border-radius:999px;background:#475569;display:block;} .dn-km-dots i.on{width:22px;background:#f472b6;}
    .dn-km-pop{position:fixed;inset:0;z-index:7110;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px;}
    .dn-km-card{background:#1e293b;border:2px solid #f472b6;border-radius:18px;padding:20px;max-width:420px;width:100%;text-align:center;color:#fff;}
    @media (min-width:900px){
      .dn-km{align-items:center;justify-content:center;padding:16px;background:radial-gradient(ellipse at top,#1e293b,#070b14);}
      .dn-km-wrap{width:min(980px,100%);height:auto;max-height:94dvh;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;border:2px solid rgba(148,163,184,.35);}
      .dn-km-panel{min-height:0;aspect-ratio:16/9;max-height:54dvh;}
    }
    @media (max-width:899px){
      .dn-km-wrap{display:flex;flex-direction:column;width:100%;height:100%;}
      .dn-km-panel{min-height:46dvh;max-height:54dvh;}
      .dn-km-bubble{padding:8px 10px calc(8px + env(safe-area-inset-bottom));gap:6px;max-height:44dvh;}
      .dn-km-spk{padding:7px 10px;}
      .dn-km-spk .jp{font-size:14.5px;line-height:1.35;}
      .dn-km-spk .id{font-size:11.5px;margin-top:2px;}
      .dn-km-w{padding:3px 8px;font-size:11.5px;}
    }
    /* Compact mobile NPC chat/kaiwa dialogs so they fit without scrolling */
    @media (max-width:700px){
      .dn-dlg{padding:10px 12px!important;max-height:46dvh!important;overflow-y:auto;font-size:13.5px!important;}
      .dn-dlg p{margin:4px 0!important;line-height:1.4!important;}
      .dn-dlg .dn-jwb{gap:6px!important;margin-top:6px!important;}
      .dn-dlg .btn{padding:7px 10px!important;min-height:36px!important;font-size:13px!important;}
    }
  `;
  document.head.appendChild(st);
}

export function bukaKomik(key, { gambar, onDone } = {}) {
  const slides = CERITA_KOMIK[key];
  if (!slides || !slides.length) return false;
  ensureCss();
  document.querySelector(".dn-km")?.remove();
  let idx = 0;

  const renderPop = (w, r, a) => {
    document.querySelector(".dn-km-pop")?.remove();
    const list = loadHafal();
    const saved = list.some(x => x.w === w);
    const el = document.createElement("div");
    el.className = "dn-km-pop";
    el.innerHTML = `<div class="dn-km-card">
      <div style="font-size:11px;color:#67e8f9;font-weight:800;letter-spacing:.08em;">KOSAKATA KOMIK</div>
      <div style="font-size:32px;font-weight:900;margin-top:6px;">${esc(w)}</div>
      <div style="color:#67e8f9;font-size:16px;">${esc(r)}</div>
      <div style="color:#6ee7b7;font-size:18px;font-weight:700;margin:8px 0 14px;">${esc(a)}</div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
        <button type="button" class="btn sm ghost" id="km-spk">🔊 Dengar</button>
        <button type="button" class="btn sm ${saved ? "gold" : ""}" id="km-sv">${saved ? "★ Tersimpan (Hapus)" : "⭐ Simpan Hafalan Komik"}</button>
        <button type="button" class="btn sm ghost" id="km-cl">Tutup</button>
      </div>
      <div style="font-size:11.5px;color:#94a3b8;margin-top:10px;">Masuk ke Hafalan Komik khusus (tidak mencampuri hafalan utama).</div>
    </div>`;
    el.onclick = (e) => { if (e.target === el) el.remove(); };
    document.body.appendChild(el);
    el.querySelector("#km-spk").onclick = () => speakJp(r || w);
    el.querySelector("#km-cl").onclick = () => el.remove();
    el.querySelector("#km-sv").onclick = () => {
      const cur = loadHafal();
      const ex = cur.findIndex(x => x.w === w);
      if (ex >= 0) cur.splice(ex, 1); else cur.push({ w, r, a });
      saveHafal(cur);
      el.remove();
      draw();
    };
  };

  const renderHafalModal = () => {
    document.querySelector(".dn-km-pop")?.remove();
    const list = loadHafal();
    let fi = 0, flip = false;
    const drawFc = () => {
      const old = document.querySelector(".dn-km-pop"); if (old) old.remove();
      const el = document.createElement("div"); el.className = "dn-km-pop";
      if (!list.length) {
        el.innerHTML = `<div class="dn-km-card"><h3>🃏 Hafalan Komik (0)</h3><p style="color:#cbd5e1;font-size:13.5px;margin:10px 0;">Belum ada kosakata tersimpan. Ketuk kata di bawah balon komik lalu tekan Simpan!</p><button type="button" class="btn sm" id="km-cl">Tutup</button></div>`;
        el.onclick = (e) => { if (e.target === el) el.remove(); };
        document.body.appendChild(el);
        el.querySelector("#km-cl").onclick = () => el.remove();
        return;
      }
      const cur = list[fi % list.length];
      el.innerHTML = `<div class="dn-km-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:12px;color:#fcd34d;font-weight:800;">🃏 Hafalan Komik (${(fi % list.length) + 1}/${list.length})</span>
          <button type="button" class="btn sm ghost" id="km-cl">✕</button>
        </div>
        <div id="km-flip" style="background:rgba(15,23,42,.85);border:1.5px solid #334155;border-radius:14px;padding:24px 12px;cursor:pointer;margin-bottom:12px;">
          <div style="font-size:30px;font-weight:900;">${esc(cur.w)}</div>
          ${flip ? `<div style="color:#67e8f9;margin-top:6px;">${esc(cur.r)}</div><div style="color:#6ee7b7;font-size:18px;font-weight:700;margin-top:6px;">${esc(cur.a)}</div>` : `<div style="color:#94a3b8;font-size:12.5px;margin-top:10px;">Tap untuk lihat arti</div>`}
        </div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="btn sm ghost" id="km-spk">🔊</button>
          <button type="button" class="btn sm ghost" id="km-del">🗑 Hapus</button>
          <button type="button" class="btn sm" id="km-nx">Berikutnya →</button>
        </div>
      </div>`;
      el.onclick = (e) => { if (e.target === el) el.remove(); };
      document.body.appendChild(el);
      el.querySelector("#km-cl").onclick = () => el.remove();
      el.querySelector("#km-flip").onclick = () => { flip = !flip; drawFc(); };
      el.querySelector("#km-spk").onclick = () => speakJp(cur.r || cur.w);
      el.querySelector("#km-del").onclick = () => { list.splice(fi % list.length, 1); saveHafal(list); flip = false; drawFc(); draw(); };
      el.querySelector("#km-nx").onclick = () => { fi++; flip = false; drawFc(); };
    };
    drawFc();
  };

  const wrap = document.createElement("div");
  wrap.className = "dn-km";
  wrap.setAttribute("role", "dialog");
  document.body.appendChild(wrap);

  const close = (done) => {
    try { window.speechSynthesis?.cancel(); } catch {}
    document.querySelector(".dn-km-pop")?.remove();
    wrap.remove();
    if (done && onDone) onDone();
  };

  const draw = () => {
    const sl = slides[idx];
    const savedSet = new Set(loadHafal().map(x => x.w));
    const bgUrl = gambar ? gambar(sl.peta) : `./assets/dunia/sendagi/${sl.peta}-siang.webp`;
    const routeHtml = sl.rute ? `<svg class="ov" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="dn-km-route" d="${sl.rute}"/></svg>` : "";
    const pinsHtml = (sl.pins || []).map(p => `<span class="dn-km-pin" style="left:${p.x}%;top:${p.y}%;background:${p.c};">${p.ico} ${esc(p.lbl)}</span>`).join("");
    const wordsHtml = (sl.kata || []).map(([w, r, a], i) => `<button type="button" class="dn-km-w ${savedSet.has(w) ? "sv" : ""}" data-wi="${i}">${savedSet.has(w) ? "★" : "＋"} ${esc(w)}</button>`).join("");
    const dotsHtml = slides.map((_, i) => `<i class="${i === idx ? "on" : ""}"></i>`).join("");
    const isLast = idx === slides.length - 1;
    wrap.innerHTML = `<div class="dn-km-wrap">
      <div class="dn-km-top">
        <div><b>${esc(sl.judul)}</b><small>POV Komik · ${idx + 1}/${slides.length}</small></div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn sm ghost" id="km-hafal">🃏 Hafalan (${savedSet.size})</button>
          <button type="button" class="btn sm ghost" id="km-x">Lewati ⏭</button>
        </div>
      </div>
      <div class="dn-km-panel">
        <img class="bg" src="${bgUrl}" alt="${esc(sl.judul)}"/>
        ${routeHtml}${pinsHtml}
        <div class="dn-km-pov">👁️ ${esc(sl.pov)}</div>
      </div>
      <div class="dn-km-bubble">
        <div class="dn-km-spk">
          <div class="who"><span>${esc(sl.pembicara)}</span><button type="button" style="background:none;border:0;cursor:pointer;font-size:15px;" id="km-tts" title="Dengar suara">🔊</button></div>
          <div class="jp" lang="ja">「${esc(sl.jp)}」</div>
          <div class="id">${esc(sl.id)}</div>
        </div>
        <div style="font-size:11px;color:#94a3b8;font-weight:700;">TAP KOSAKATA UNTUK ARTI &amp; SIMPAN KE HAFALAN KOMIK:</div>
        <div class="dn-km-words">${wordsHtml}</div>
        <div class="dn-km-foot">
          <div class="dn-km-dots">${dotsHtml}</div>
          <div style="display:flex;gap:6px;">
            ${idx > 0 ? `<button type="button" class="btn sm ghost" id="km-prev">←</button>` : ""}
            <button type="button" class="btn sm" id="km-next">${isLast ? "Selesai →" : esc(sl.jawab || "Lanjut") + " →"}</button>
          </div>
        </div>
      </div>
    </div>`;
    wrap.querySelector("#km-x").onclick = () => close(!!onDone);   // lewati cutscene = tetap dibawa ke tujuannya
    wrap.querySelector("#km-hafal").onclick = () => renderHafalModal();
    wrap.querySelector("#km-tts").onclick = () => speakJp(sl.jp);
    wrap.querySelector("#km-prev")?.addEventListener("click", () => { idx--; draw(); });
    wrap.querySelector("#km-next").onclick = () => { if (isLast) close(true); else { idx++; draw(); } };
    wrap.querySelectorAll("[data-wi]").forEach(b => {
      b.onclick = () => { const [w, r, a] = sl.kata[+b.dataset.wi]; renderPop(w, r, a); };
    });
    speakJp(sl.jp);
  };
  draw();
  return true;
}
