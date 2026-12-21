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
  yuna: N("Yuna", "由奈", "Pedagang keliling yang menjual apa saja asal bisa dijelaskan dalam satu kalimat bahasa Jepang. Dagangannya sering habis karena pembelinya sibuk ngobrol.", "n5", 5000, .6, { rupa: ["light", "#6b3e26", "fh_lurus_panjang", "o_yukata_sakura"] }),
  ren: N("Ren", "蓮", "Murid akademi yang tidur tiga jam semalam demi mengejar N3. Dia bisa tidur sambil berdiri dan jawabannya tetap benar.", "n3", 3800, .72, { rupa: ["light", "#1f2a44", "messy", "o_hoodie_abu"] }),
  hana: N("Hana", "花", "Pelayan istana yang tahu semua gosip tapi tidak pernah membocorkan satu pun. Satu-satunya yang bisa membuatnya bicara hanyalah kue manju.", "n4", 4600, .64, { rupa: ["light", "#3b2a20", "hr_bob", "o2_pelaut"] }),
  sota: N("Sota", "蒼太", "Kurir kerajaan yang berlari ke mana-mana. Pernah mengantar surat ke pulau SSW dan kembali dengan 14 kosakata baru dan satu sandal hilang.", "n4", 4000, .68, { rupa: ["tan", "#7a4a1e", "short", "o_jaket_denim"] }),
  mei: N("Mei", "芽衣", "Pelukis jalanan yang menggambar peta kerajaan dari ingatan. Peta buatannya selalu benar, kecuali bagian kuil: katanya terlalu indah untuk digambar.", "n3", 4200, .7, { rupa: ["light", "#4a2c5a", "fh_cepol_atas", "o_sweater_krem"] }),
  daichi: N("Daichi", "大地", "Pemburu yang sebenarnya vegetarian. Dia berburu hanya untuk mengantar hasil buruan ke Chef Daigo, lalu pergi sebelum ditanya.", "n3", 3600, .74, { rupa: ["tan", "#3a2a1a", "hr_ponytail", "o_haori_ninja", { item_tangan: "hh_busur" }] }),
  rika: N("Rika", "里香", "Penyanyi keliling yang menulis lagu dari kosakata JLPT. Lagu favoritnya berjudul 'Joshi Itsutsu' dan belum ada yang bisa menebak artinya.", "n2", 3400, .78, { rupa: ["light", "#c4506a", "fh_hime", "kimono", { item_tangan: "hh_gitar" }] }),

  // ---- pengawal istana: makin mewah perlengkapannya, makin kuat ----
  daiki: N("Prajurit Daiki", "兵士 大樹", "Prajurit baru yang bangga pada tombaknya. Baru lulus ujian masuk pengawal, dan masih hafal semua pertanyaannya.", "n4", 4300, .66, { rupa: ["medium", "#2b2b2b", "short", "o_armor_samurai", { item_tangan: "hh_yari" }] }),
  ryu: N("Kapten Ryu", "隊長 龍", "Kapten pengawal bersayap gargoyle. Konon dia tidak pernah tidur, hanya memejamkan satu mata bergantian.", "n3", 3700, .72, { rupa: ["tan", "#1b1b1b", "spiky", "o_armor_samurai", { item_tangan: "hh_pedang_api", sayap: "sy_gargoyle" }] }),
  seiya: N("Ksatria Seiya", "騎士 星夜", "Ksatria berpedang es. Tenang, jarang bicara, tetapi hafal ribuan kanji dan tidak pernah salah jawab dua kali.", "n2", 3200, .8, { rupa: ["light", "#c9d6ff", "hr_ponytail", "o_armor_samurai", { item_tangan: "hh_pedang_es", sayap: "sy_es" }] }),
  tsubasa: N("Jenderal Tsubasa", "将軍 翼", "Jenderal bersayap malaikat, pengawal terkuat kerajaan. Yang pernah menang melawannya hanya satu orang: sang raja, dan itu pun lewat kuis.", "n1", 2600, .88, { rupa: ["light", "#fff3c4", "fh_lurus_panjang", "o_armor_samurai", { item_tangan: "hh_excalibur", sayap: "sy_malaikat" }] }),

  // ---- warga desa (berkeliaran di Desa) ----
  takumi: N("Takumi", "匠", "Petani sawah yang bisa mengukur panen dari bunyi angin. Dia belajar bahasa Jepang formal hanya untuk menawar harga pupuk dengan sopan.", "n5", 5200, .58, { rupa: ["tan", "#2b2b2b", "short", "o_kemeja_kotak"] }),
  sakura: N("Nenek Sakura", "さくらばあちゃん", "Berumur 87 tahun dan masih bisa mengalahkan cucunya di kartu kosakata. 'Otak itu seperti kebun,' katanya, 'rajin disiram, rajin berbuah.'", "n2", 3900, .76, { rupa: ["light", "#c9c9d0", "hr_bun", "o2_yukata_hijau"] }),
  haruto: N("Haruto", "陽翔", "Nelayan kolam yang tidak pernah menangkap ikan. Dia datang untuk berpikir, dan pulang dengan sebuah ide.", "n4", 4400, .66, { rupa: ["medium", "#2a2f3a", "messy", "o_sweater_krem"] }),
  nao: N("Nao", "直", "Anak kecil penjual bunga yang menolak dipanggil 'adik'. Dia sudah hafal 800 kanji dan senang membuktikannya.", "n3", 4000, .7, { rupa: ["light", "#7a3a22", "fh_pixie", "o_hoodie_abu"] }),
  jiro: N("Jiro", "次郎", "Pendaki yang sedang menuju arena bos. Sudah tiga kali kalah, dan tiga kali pula pulang membawa oleh-oleh dari desa.", "n3", 3800, .72, { rupa: ["tan", "#3a2a1a", "spiky", "o_jaket_denim", { item_tangan: "hh_kapak" }] }),
  emi: N("Emi", "絵美", "Bidan desa yang selalu membawa buku saku kosakata di apron. Dia bilang kata-kata baru lahir sama seperti bayi: butuh sabar.", "n4", 4300, .67, { rupa: ["light", "#3b2a20", "hr_ponytail", "o2_kemeja_putih"] }),
  kenta: N("Kenta", "健太", "Pemuda pecandu game yang percaya level N1 bisa dicapai dengan grinding. Hasil: dia benar. Hanya makan waktu empat tahun.", "n2", 3600, .78, { rupa: ["light", "#1b1b1b", "formal", "o_hoodie_abu"] }),
  tomoe: N("Tomoe", "巴", "Pembuat teh yang menuang dengan satu gerakan tanpa tumpah. Latihannya: setiap tamu harus menyebutkan satu kata baru sebelum cangkir terisi.", "n1", 3000, .84, { rupa: ["light", "#2b1d2b", "fh_lurus_panjang", "o_hakama_miko", { item_tangan: "hh_kipas" }] }),
};

export const WARGA = {
  istana: ["daiki", "ryu", "seiya", "tsubasa"],
  kerajaan: ["kaito", "yuna", "ren", "hana", "sota", "mei", "daichi", "rika"],
  desa: ["takumi", "sakura", "haruto", "nao", "jiro", "emi", "kenta", "tomoe"],
};

const kar = (r) => ({ skinTone: r[0], hairColor: r[1], equipped: { rambut: r[2], pakaian: r[3], ...(r[4] || {}) } });   // r[4] = perlengkapan: senjata (item_tangan), sayap, aura
/** Gambar SVG karakter NPC (hanya untuk NPC yang punya rupa) */
export const svgNpc = (id) => { const r = NPC[id]?.rupa; return r ? charSvg(kar(r)) : ""; };
/** Data lawan untuk duel (dipakai duel.js lewat window.__duelNpc) */
export const lawanNpc = (id) => { const n = NPC[id]; if (!n) return null; return { id: n.img ? id : "npc-" + id, nama: n.nama, jp: n.jp, lv: n.lv, wait: n.wait, akurasi: n.akurasi, ...(n.img ? { img: "npc-" + n.img } : { svg: svgNpc(id) }) }; };
