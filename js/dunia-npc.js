/* Semua penghuni Dunia Shirose. Tiap NPC UNIK: satu nama, satu cerita, satu tampilan, hanya muncul di satu tempat, dan bisa diajak duel.
 * img = sprite lukisan (assets/dunia/npc-<img>.webp) · rupa = [kulit, warnaRambut, rambut, pakaian] (digambar dengan charSvg). */
import { charSvg } from "./chibi.js";

const N = (nama, jp, cerita, lv, wait, akurasi, tampil) => ({ nama, jp, cerita, lv, wait, akurasi, ...tampil });
export const NPC = {
  // ---- penjaga tempat (sprite lukisan, masing-masing hanya sekali) ----
  raja: N("Raja Hiroshi", "王様", "Dulu Hiroshi cuma anak pedagang teh yang gagal ujian bahasa tiga kali. Sekarang dia raja yang percaya: tidak ada murid bodoh, yang ada murid yang belum ketemu cara belajarnya.", "n5", 5200, .6, { img: "raja" }),
  penjahit: N("Nyonya Oyuki", "仕立て屋 おゆき", "Menjahit kimono sejak umur 9. Konon dia menyelipkan satu kosakata kecil di setiap jahitan, supaya pemakainya ingat tanpa sadar.", "n5", 5000, .6, { img: "penjahit" }),
  "pandai-besi": N("Tetsuo", "鍛冶屋 鉄雄", "Tetsuo menempa katana selama 30 tahun tapi belum pernah menjualnya. Katanya, pedang terbaik adalah yang tak perlu dihunus.", "n4", 4600, .65, { img: "pandai-besi" }),
  "penjaga-buku": N("Shiori", "司書 栞", "Hafal letak setiap buku di tokonya, bahkan dalam gelap. Rahasianya: dia membaca satu halaman sebelum tidur, tiap malam, selama 12 tahun.", "n3", 4200, .7, { img: "penjaga-buku" }),
  "penata-rias": N("Mizuki", "美容師 瑞希", "Mizuki bisa menebak kepribadian orang dari model rambutnya. Dia belum pernah salah, kecuali pada kucingnya sendiri.", "n4", 4600, .65, { img: "penata-rias" }),
  guru: N("Sensei Kenji", "先生 健二", "Pensiunan guru yang mengajar tiga generasi satu desa. Muridnya bilang, marahnya Kenji-sensei lebih lembut dari pujian guru lain.", "n2", 3800, .75, { img: "guru" }),
  "juru-masak": N("Daigo", "料理人 大吾", "Juru masak yang membuka kedai permainan karena bosan menang lomba masak. 'Kalah itu bumbu,' katanya, 'bikin menang terasa gurih.'", "n3", 4200, .7, { img: "juru-masak" }),
  pendeta: N("Miko Akane", "巫女 茜", "Menjaga kuil sejak kecil. Tiap pagi dia menyapu halaman sambil menghafal satu kanji; sudah lebih dari 2.000 kanji, dan dia masih menyapu.", "n2", 3800, .75, { img: "pendeta" }),

  // ---- penghuni bangunan di desa (digambar dari karakter) ----
  haru: N("Pak Haru", "晴さん", "Pemilik rumah tempat kamu pulang. Dulu pelaut, sekarang suka cerita soal badai pertama yang membuatnya belajar bilang 'tasukete' (tolong).", "n5", 5000, .6, { rupa: ["medium", "#5a4636", "short", "o_kemeja_kotak"] }),
  sumire: N("Bu Sumire", "すみれ", "Pengurus onsen. Dia percaya air panas melarutkan lelah dan juga lupa kosakata, jadi tiap tamu wajib ditanya satu kata sebelum berendam.", "n4", 4400, .66, { rupa: ["light", "#8a8f9b", "hr_bun", "o_yukata_biru"] }),
  gen: N("Taisho Gen", "大将 玄", "Pemilik kedai ramen yang kuahnya direbus 18 jam. Gen menolak resep tertulis: 'Kalau kamu butuh catatan, kamu belum mengerti rasanya.'", "n3", 4000, .72, { rupa: ["tan", "#2a2a2a", "hr_topknot", "o2_kemeja_putih"] }),

  // ---- warga kota (berkeliaran di Kerajaan) ----
  kaito: N("Kaito", "海斗", "Penjaga gerbang istana yang selalu berdiri tegak. Rahasianya: dia sebenarnya takut ketinggian, jadi dia memilih jaga di tanah.", "n4", 4500, .66, { rupa: ["medium", "#2b2b2b", "spiky", "o_armor_samurai", { item_tangan: "hh_yari" }] }),
  yuna: N("Yuna", "由奈", "Pedagang keliling yang menjual apa saja asal bisa dijelaskan dalam satu kalimat bahasa Jepang. Dagangannya sering habis karena pembelinya sibuk ngobrol.", "n5", 5000, .6, { rupa: ["light", "#6b3e26", "fh_lurus_panjang", "o_yukata_biru"] }),
  ren: N("Ren", "蓮", "Murid akademi yang tidur tiga jam semalam demi mengejar N3. Dia bisa tidur sambil berdiri dan jawabannya tetap benar.", "n3", 3800, .72, { rupa: ["light", "#1f2a44", "hr_kfluffy", "o_hoodie_abu"] }),
  hana: N("Hana", "花", "Pelayan istana yang tahu semua gosip tapi tidak pernah membocorkan satu pun. Satu-satunya yang bisa membuatnya bicara hanyalah kue manju.", "n4", 4600, .64, { rupa: ["light", "#3b2a20", "hr_bob", "o2_pelaut"] }),
  sota: N("Sota", "蒼太", "Kurir kerajaan yang berlari ke mana-mana. Pernah mengantar surat ke pulau SSW dan kembali dengan 14 kosakata baru dan satu sandal hilang.", "n4", 4000, .68, { rupa: ["tan", "#7a4a1e", "hr_kcomma", "o_jaket_denim"] }),
  mei: N("Mei", "芽衣", "Pelukis jalanan yang menggambar peta kerajaan dari ingatan. Peta buatannya selalu benar, kecuali bagian kuil: katanya terlalu indah untuk digambar.", "n3", 4200, .7, { rupa: ["light", "#4a2c5a", "fh_cepol_atas", "o_sweater_krem"] }),
  daichi: N("Daichi", "大地", "Pemburu yang sebenarnya vegetarian. Dia berburu hanya untuk mengantar hasil buruan ke Chef Daigo, lalu pergi sebelum ditanya.", "n3", 3600, .74, { rupa: ["tan", "#3a2a1a", "hr_kmanbun", "o_haori_ninja", { item_tangan: "hh_busur" }] }),
  rika: N("Rika", "里香", "Penyanyi keliling yang menulis lagu dari kosakata JLPT. Lagu favoritnya berjudul 'Joshi Itsutsu' dan belum ada yang bisa menebak artinya.", "n2", 3400, .78, { rupa: ["light", "#5b3a8a", "fh_hime", "o2_kemeja_putih", { item_tangan: "hh_gitar" }] }),

  // ---- pengawal istana: makin mewah perlengkapannya, makin kuat ----
  daiki: N("Prajurit Daiki", "兵士 大樹", "Prajurit baru yang bangga pada tombaknya. Baru lulus ujian masuk pengawal, dan masih hafal semua pertanyaannya.", "n4", 4300, .66, { rupa: ["medium", "#2b2b2b", "short", "o_armor_samurai", { item_tangan: "hh_yari" }] }),
  ryu: N("Kapten Ryu", "隊長 龍", "Kapten pengawal bersayap gargoyle. Konon dia tidak pernah tidur, hanya memejamkan satu mata bergantian.", "n3", 3700, .72, { rupa: ["tan", "#1b1b1b", "spiky", "o_armor_samurai", { item_tangan: "hh_pedang_api", sayap: "sy_gargoyle" }] }),
  seiya: N("Ksatria Seiya", "騎士 星夜", "Ksatria berpedang es. Tenang, jarang bicara, tetapi hafal ribuan kanji dan tidak pernah salah jawab dua kali.", "n2", 3200, .8, { rupa: ["light", "#c9d6ff", "hr_ponytail", "o_armor_samurai", { item_tangan: "hh_pedang_es", sayap: "sy_es" }] }),
  tsubasa: N("Jenderal Tsubasa", "将軍 翼", "Jenderal bersayap malaikat, pengawal terkuat kerajaan. Yang pernah menang melawannya hanya satu orang: sang raja, dan itu pun lewat kuis.", "n1", 2600, .88, { rupa: ["light", "#fff3c4", "fh_lurus_panjang", "o_armor_samurai", { item_tangan: "hh_excalibur", sayap: "sy_malaikat" }] }),

  // ---- warga baru: ninja, putri, dan cowok-cowok keren ----
  ayame: N("Putri Ayame", "灰かぶり姫 彩目", "Dulu dia menyapu abu tungku di rumah tirinya, dan menghafal satu kanji tiap kali menyapu. Saat pesta kerajaan, satu sandal kacanya tertinggal, dan satu kuis kanji membuatnya jadi putri.", "n3", 3900, .72, { rupa: ["light", "#f5d76e", "hr_kputri", "o_kimono_biru"] }),
  kaede: N("Kunoichi Kaede", "くノ一 楓", "Ninja wanita yang menyelinap ke perpustakaan istana hanya untuk membaca. Dia bilang tidak mencuri, hanya meminjam tanpa bilang-bilang.", "n2", 3300, .8, { rupa: ["light", "#1b1b2b", "hr_kninja", "o_haori_ninja", { item_tangan: "hh_kunai" }] }),
  hayate: N("Hayate", "疾風", "Ninja pengantar surat yang sampai sebelum surat ditulis. Sayangnya, dia suka lupa isi suratnya.", "n3", 3600, .74, { rupa: ["medium", "#23232f", "hr_kmid", "o_haori_ninja", { item_tangan: "hh_shuriken" }] }),
  joon: N("Joon", "ジュン", "Pelajar pindahan yang rambutnya selalu rapi, bahkan sehabis lari pagi. Dia menyebut itu 'disiplin', sementara semua orang menyebutnya sihir.", "n3", 3800, .72, { rupa: ["light", "#3b2a22", "hr_kcomma", "o_jas_navy"] }),
  minho: N("Minho", "ミンホ", "Model majalah yang diam-diam lebih suka membaca kamus. Fotonya di mana-mana, tetapi dia lebih bangga pada nilai kanjinya.", "n2", 3400, .78, { rupa: ["light", "#2b2b33", "hr_ktwoblock", "o2_jas_putih"] }),
  mio: N("Penyihir Mio", "魔女 澪", "Penyihir muda yang mantranya hanya jalan kalau kosakatanya benar. Pernah mengubah sepatu jadi kodok gara-gara salah partikel.", "n3", 3700, .74, { rupa: ["light", "#7c3aed", "hr_long", "o_jubah_penyihir", { item_tangan: "hh_tongkat_sihir" }] }),
  reina: N("Ksatria Reina", "騎士 玲奈", "Ksatria wanita yang menjaga gerbang barat. Katanya, baju zirah itu berat, tapi lupa kosakata jauh lebih berat.", "n2", 3200, .8, { rupa: ["tan", "#8b1e2d", "hr_ponytail", "o_armor_besi", { item_tangan: "hh_pedang_es", sayap: "sy_es" }] }),
  kazuki: N("Kazuki", "和樹", "Ronin yang meninggalkan kampung halaman untuk mencari katana terbaik. Ketemunya cuma kedai takoyaki, tapi dia merasa cukup.", "n2", 3300, .8, { rupa: ["medium", "#1b1b1b", "hr_kanime", "o_armor_samurai", { item_tangan: "hh_katana" }] }),
  sakurako: N("Sakurako", "さくらこ", "Idol keliling yang lagunya dibuat dari daftar kosakata N4. Penontonnya hafal liriknya, sekaligus lulus ujian.", "n4", 4200, .66, { rupa: ["light", "#3b82f6", "hr_twin", "o2_pelaut"] }),
  haneul: N("Haneul", "ハヌル", "Barista yang menyeduh kopi sambil mengoreksi kosakata pelanggan. Rambutnya halus berkibar, dan senyumnya bikin antrean panjang.", "n3", 3800, .72, { rupa: ["light", "#6b4f3a", "hr_kfluffy", "o_sweater_krem"] }),
  seojun: N("Seojun", "ソジュン", "Musisi jalanan bergitar yang menulis lagu cinta dengan partikel yang selalu benar. Banyak yang suka lagunya, sebagian karena partikelnya.", "n3", 3700, .73, { rupa: ["light", "#2b2b33", "hr_kwolf", "o_jaket_denim", { item_tangan: "hh_gitar" }] }),
  rei: N("Rei", "零", "Pendeta muda dari kuil gunung yang berjalan turun tiap pagi hanya untuk membeli manju. Rambutnya diikat rapi dan jarang bicara.", "n2", 3500, .78, { rupa: ["light", "#1b1b1b", "hr_kmanbun", "o_kimono_biru"] }),
  daehyun: N("Daehyun", "デヒョン", "Pengusaha muda yang tampil dengan jas putih setiap hari. Rahasia kesuksesannya: menghafal satu kata tiap rapat.", "n2", 3400, .79, { rupa: ["light", "#d9dde6", "hr_kpomp", "o2_jas_putih"] }),
  yuto: N("Yuto", "悠斗", "Mahasiswa pertukaran yang tidurnya di perpustakaan. Rambutnya belah tengah, dan nilai ujiannya tidak pernah di bawah 90.", "n3", 3700, .72, { rupa: ["light", "#4a3322", "hr_kmid", "o_hoodie_abu"] }),
  taeyang: N("Taeyang", "テヤン", "Penari jalanan yang gerakannya selalu pas dengan irama. Rambut slick-back-nya jadi ciri khas, dan orang menyebutnya 'si rapi'.", "n3", 3800, .72, { rupa: ["tan", "#20202a", "hr_kslick", "o_jas_navy"] }),

  // ---- warga desa (berkeliaran di Desa) ----
  takumi: N("Takumi", "匠", "Petani sawah yang bisa mengukur panen dari bunyi angin. Dia belajar bahasa Jepang formal hanya untuk menawar harga pupuk dengan sopan.", "n5", 5200, .58, { rupa: ["tan", "#2b2b2b", "short", "o_kemeja_kotak"] }),
  sakura: N("Nenek Sakura", "さくらばあちゃん", "Berumur 87 tahun dan masih bisa mengalahkan cucunya di kartu kosakata. 'Otak itu seperti kebun,' katanya, 'rajin disiram, rajin berbuah.'", "n2", 3900, .76, { rupa: ["light", "#c9c9d0", "hr_bun", "o2_yukata_hijau"] }),
  haruto: N("Haruto", "陽翔", "Nelayan kolam yang tidak pernah menangkap ikan. Dia datang untuk berpikir, dan pulang dengan sebuah ide.", "n4", 4400, .66, { rupa: ["medium", "#2a2f3a", "hr_kmid", "o_sweater_krem"] }),
  nao: N("Nao", "直", "Anak kecil penjual bunga yang menolak dipanggil 'adik'. Dia sudah hafal 800 kanji dan senang membuktikannya.", "n3", 4000, .7, { rupa: ["light", "#7a3a22", "fh_pixie", "o_hoodie_abu"] }),
  jiro: N("Jiro", "次郎", "Pendaki yang sedang menuju arena bos. Sudah tiga kali kalah, dan tiga kali pula pulang membawa oleh-oleh dari desa.", "n3", 3800, .72, { rupa: ["tan", "#3a2a1a", "hr_kanime", "o_jaket_denim", { item_tangan: "hh_kapak" }] }),
  emi: N("Emi", "絵美", "Bidan desa yang selalu membawa buku saku kosakata di apron. Dia bilang kata-kata baru lahir sama seperti bayi: butuh sabar.", "n4", 4300, .67, { rupa: ["light", "#3b2a20", "hr_ponytail", "o2_kemeja_putih"] }),
  kenta: N("Kenta", "健太", "Pemuda pecandu game yang percaya level N1 bisa dicapai dengan grinding. Hasil: dia benar. Hanya makan waktu empat tahun.", "n2", 3600, .78, { rupa: ["light", "#1b1b1b", "hr_ktwoblock", "o_hoodie_abu"] }),
  tomoe: N("Tomoe", "巴", "Pembuat teh yang menuang dengan satu gerakan tanpa tumpah. Latihannya: setiap tamu harus menyebutkan satu kata baru sebelum cangkir terisi.", "n1", 3000, .84, { rupa: ["light", "#2b1d2b", "fh_lurus_panjang", "o_hakama_miko", { item_tangan: "hh_kipas" }] }),
};

export const WARGA = {
  istana: ["daiki", "ryu", "seiya", "tsubasa"],
  kerajaan: ["kaito", "yuna", "ren", "hana", "sota", "mei", "daichi", "rika", "ayame", "kaede", "hayate", "joon", "minho", "mio", "reina", "kazuki"],
  desa: ["takumi", "sakura", "haruto", "nao", "jiro", "emi", "kenta", "tomoe", "sakurako", "haneul", "seojun", "rei", "daehyun", "yuto", "taeyang"],
};

const kar = (r) => ({ skinTone: r[0], hairColor: r[1], equipped: { rambut: r[2], pakaian: r[3], ...(r[4] || {}) } });   // r[4] = perlengkapan: senjata (item_tangan), sayap, aura
/** Gambar SVG karakter NPC (hanya untuk NPC yang punya rupa) */
export const svgNpc = (id) => { const r = NPC[id]?.rupa; return r ? charSvg(kar(r)) : ""; };
/** Data lawan untuk duel (dipakai duel.js lewat window.__duelNpc) */
export const lawanNpc = (id) => { const n = NPC[id]; if (!n) return null; return { id: n.img ? id : "npc-" + id, nama: n.nama, jp: n.jp, lv: n.lv, wait: n.wait, akurasi: n.akurasi, ...(n.img ? { img: "npc-" + n.img } : { svg: svgNpc(id) }) }; };
