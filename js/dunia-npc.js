/* Semua penghuni Dunia Shirose. Tiap NPC UNIK: satu nama, satu cerita, satu tampilan, hanya muncul di satu tempat, dan bisa diajak duel.
 * img = sprite lukisan (assets/dunia/npc-<img>.webp) · rupa = [kulit, warnaRambut, rambut, pakaian] (digambar dengan charSvg). */
import { charSvg } from "./chibi.js";

const N = (nama, jp, cerita, lv, wait, akurasi, tampil) => ({ nama, jp, cerita, lv, wait, akurasi, ...tampil });
export const NPC = {
  // ---- penjaga tempat (sprite lukisan, masing-masing hanya sekali) ----
  raja: N("Raja Bagas", "バガス王", "Dulu Bagas cuma anak pedagang teh yang gagal ujian bahasa tiga kali. Sekarang dia raja yang percaya: tidak ada murid bodoh, yang ada murid yang belum ketemu cara belajarnya.", "n5", 5200, .6, { img: "raja" }),
  penjahit: N("Nyonya Ratna", "ラトナ", "Menjahit kimono sejak umur 9. Konon dia menyelipkan satu kosakata kecil di setiap jahitan, supaya pemakainya ingat tanpa sadar.", "n5", 5000, .6, { img: "penjahit" }),
  "pandai-besi": N("Bang Jaka", "ジャカ", "Jaka menempa katana selama 30 tahun tapi belum pernah menjualnya. Katanya, pedang terbaik adalah yang tak perlu dihunus.", "n4", 4600, .65, { img: "pandai-besi" }),
  "penjaga-buku": N("Kak Wulan", "ウラン", "Hafal letak setiap buku di tokonya, bahkan dalam gelap. Rahasianya: dia membaca satu halaman sebelum tidur, tiap malam, selama 12 tahun.", "n3", 4200, .7, { img: "penjaga-buku" }),
  "penata-rias": N("Mbak Sekar", "セカル", "Sekar bisa menebak kepribadian orang dari model rambutnya. Dia belum pernah salah, kecuali pada kucingnya sendiri.", "n4", 4600, .65, { img: "penata-rias" }),
  guru: N("Pak Guru Budi", "ブディ先生", "Pensiunan guru yang mengajar tiga generasi satu desa. Muridnya bilang, marahnya Pak Budi lebih lembut dari pujian guru lain.", "n2", 3800, .75, { img: "guru" }),
  "juru-masak": N("Mas Bayu", "バユ", "Juru masak yang membuka kedai permainan karena bosan menang lomba masak. 'Kalah itu bumbu,' katanya, 'bikin menang terasa gurih.'", "n3", 4200, .7, { img: "juru-masak" }),
  pendeta: N("Miko Dewi", "デウィ", "Menjaga kuil sejak kecil. Tiap pagi dia menyapu halaman sambil menghafal satu kanji; sudah lebih dari 2.000 kanji, dan dia masih menyapu.", "n2", 3800, .75, { img: "pendeta" }),

  // ---- penghuni bangunan di desa (digambar dari karakter) ----
  haru: N("Pak Haryo", "ハリョ", "Kakek ramah yang rumahnya di dekat pasar selalu terbuka untuk tamu. Dulu pelaut, sekarang suka cerita soal badai pertama yang membuatnya belajar bilang 'tasukete' (tolong).", "n5", 5000, .6, { rupa: ["medium", "#5a4636", "short", "o_kemeja_kotak"] }),
  sumire: N("Bu Sri", "スリ", "Pengurus onsen. Dia percaya air panas melarutkan lelah dan juga lupa kosakata, jadi tiap tamu wajib ditanya satu kata sebelum berendam.", "n4", 4400, .66, { rupa: ["light", "#8a8f9b", "fh_cepol_atas", "o_yukata_biru"] }),
  gen: N("Juragan Gani", "ガニ", "Pemilik kedai ramen yang kuahnya direbus 18 jam. Gani menolak resep tertulis: 'Kalau kamu butuh catatan, kamu belum mengerti rasanya.'", "n3", 4000, .72, { rupa: ["tan", "#2a2a2a", "hr_topknot", "o2_kemeja_putih"] }),

  kasir: N("Bang Ucup", "ウチュプ", "Kasir shift malam SHIROSE MART. Sudah mengucapkan 'irasshaimase' lebih dari sejuta kali, sampai pernah keceplosan bilang begitu ke pintu kulkasnya sendiri.", "n5", 5000, .62, { rupa: ["tan", "#2a2a2a", "hr_kcomma", "o2_kemeja_putih"] }),

  dokter: N("Dokter Lestari", "レスタリ先生", "Dokter klinik Sendagi yang menulis resep dengan huruf paling rapi se-Tokyo. Katanya, tulisan yang terbaca sudah setengah obatnya.", "n3", 4000, .72, { rupa: ["light", "#2b1d16", "fh_ponytail", "o2_jas_putih"] }),
  barista: N("Mas Galih", "ガリ", "Barista kafe yang hafal pesanan semua orang, tapi selalu lupa di mana menaruh kacamatanya sendiri.", "n4", 4400, .66, { rupa: ["tan", "#3b2a22", "hr_kmanbun", "o_kemeja_kotak"] }),
  lapakbuku: N("Mbah Karso", "カルソ", "Penjual buku bekas di pasar. Dia selalu menyelipkan satu kartu kosakata di halaman terakhir, supaya pembelinya membaca sampai habis.", "n3", 4300, .7, { rupa: ["medium", "#c9c9d0", "short", "o_yukata_biru"] }),
  serbaada: N("Ibu Tuti", "トゥティ", "Pemilik toko serba ada yang menjual segalanya kecuali kesabaran. Itu, katanya, harus dibawa sendiri dari rumah.", "n5", 5000, .6, { rupa: ["light", "#5a4636", "fh_cepol_atas", "o_yukata_biru"] }),

  shien: N("Kak Nisa", "ニサ", "Staf lembaga pendukung terdaftar (登録支援機関). Dulu dia sendiri datang ke Haneda dengan satu koper dan tiga kata bahasa Jepang, jadi sekarang dia menjemput setiap pendatang baru.", "n2", 3800, .74, { rupa: ["medium", "#2b1d16", "fh_ponytail", "o2_kemeja_putih"] }),

  // ---- warga kota (berkeliaran di Kerajaan) ----
  kaito: N("Dimas", "ディマス", "Penjaga gerbang kuil yang selalu berdiri tegak. Rahasianya: dia sebenarnya takut ketinggian, jadi dia memilih jaga di tanah.", "n4", 4500, .66, { rupa: ["medium", "#2b2b2b", "spiky", "o_armor_samurai", { item_tangan: "hh_yari" }] }),
  yuna: N("Yuni", "ユニ", "Pedagang keliling yang menjual apa saja asal bisa dijelaskan dalam satu kalimat bahasa Jepang. Dagangannya sering habis karena pembelinya sibuk ngobrol.", "n5", 5000, .6, { rupa: ["light", "#6b3e26", "fh_lurus_panjang", "o_yukata_biru"] }),
  ren: N("Rendi", "レンディ", "Murid akademi yang tidur tiga jam semalam demi mengejar N3. Dia bisa tidur sambil berdiri dan jawabannya tetap benar.", "n3", 3800, .72, { rupa: ["light", "#1f2a44", "hr_kfluffy", "o_hoodie_abu"] }),
  dewi: N("Dewi", "デウィ", "Penjual kue yang menamai tiap kuenya dengan satu kata kerja bahasa Jepang. Kalau pembeli bisa menebak artinya, kuenya gratis.", "n5", 4300, .66, { rupa: ["light", "#2b1d16", "fh_lurus_panjang", "o2_yukata_hijau"] }),
  fitri: N("Fitri", "フィトリ", "Penjaga perpustakaan keliling yang menyimpan buku di dalam keranjang sepeda. Dia hafal 300 kanji dan selalu mengingatkan: pelan-pelan, jangan lompat bab.", "n4", 4300, .66, { rupa: ["tan", "#3b2a20", "fh_ponytail", "o2_kemeja_putih"] }),
  anggun: N("Anggun", "アングン", "Penari yang berlatih di tepi sungai tiap pagi. Katanya, kosakata baru paling cepat nempel kalau diucapkan sambil bergerak.", "n3", 4300, .66, { rupa: ["light", "#1d1d2b", "fh_lurus_panjang", "o_sweater_krem"] }),
  citra: N("Citra", "チトラ", "Pelukis kaligrafi yang menulis satu kanji besar tiap fajar. Hari ini dia menulis 「楽」 dan menolak menjelaskan alasannya.", "n3", 4300, .66, { rupa: ["light", "#4a2c1a", "fh_hime", "o2_yukata_hijau"] }),
  laras: N("Laras", "ララス", "Petani teh muda yang membaca soal JLPT sambil memetik pucuk daun. Bacaannya N2 tapi tangannya secepat kilat.", "n2", 4300, .66, { rupa: ["tan", "#2b1d16", "fh_kuncir_dua", "o2_pelaut"] }),
  bunga: N("Bunga", "ブンガ", "Gadis penjual bunga yang kenal nama semua bunga dalam tiga bahasa. Dia suka menantang pelancong main shiritori bunga.", "n5", 4300, .66, { rupa: ["light", "#5a3b1f", "fh_pixie", "o_sweater_krem"] }),
  hana: N("Hani", "ハニ", "Pelayan kafe yang tahu semua gosip tapi tidak pernah membocorkan satu pun. Satu-satunya yang bisa membuatnya bicara hanyalah kue manju.", "n4", 4600, .64, { rupa: ["light", "#3b2a20", "fh_bob_pendek", "gn_maid", { aksesori: "fa_bando_maid" }] }),
  sota: N("Satria", "サトリア", "Kurir Sendagi yang berlari ke mana-mana. Pernah mengantar surat ke pulau SSW dan kembali dengan 14 kosakata baru dan satu sandal hilang.", "n4", 4000, .68, { rupa: ["tan", "#7a4a1e", "hr_kcomma", "o_jaket_denim"] }),
  mei: N("Melati", "ムラティ", "Pelukis jalanan yang menggambar peta Sendagi dari ingatan. Peta buatannya selalu benar, kecuali bagian kuil: katanya terlalu indah untuk digambar.", "n3", 4200, .7, { rupa: ["light", "#4a2c5a", "fh_cepol_atas", "o_sweater_krem"] }),
  daichi: N("Dadang", "ダダン", "Pemburu yang sebenarnya vegetarian. Dia berburu hanya untuk mengantar hasil buruan ke Mas Bayu, lalu pergi sebelum ditanya.", "n3", 3600, .74, { rupa: ["tan", "#3a2a1a", "hr_kmanbun", "o_haori_ninja", { item_tangan: "hh_busur" }] }),
  rika: N("Rini", "リニ", "Penyanyi keliling yang menulis lagu dari kosakata JLPT. Lagu favoritnya berjudul 'Joshi Itsutsu' dan belum ada yang bisa menebak artinya.", "n2", 3400, .78, { rupa: ["light", "#5b3a8a", "fh_hime", "o2_kemeja_putih", { item_tangan: "hh_gitar" }] }),

  // ---- pengawal istana: makin mewah perlengkapannya, makin kuat ----
  daiki: N("Prajurit Danu", "ダヌ", "Prajurit baru yang bangga pada tombaknya. Baru lulus ujian masuk pengawal, dan masih hafal semua pertanyaannya.", "n4", 4300, .66, { rupa: ["medium", "#2b2b2b", "short", "o_armor_samurai", { item_tangan: "hh_yari" }] }),
  ryu: N("Kapten Rangga", "ランガ", "Kapten pengawal bersayap gargoyle. Konon dia tidak pernah tidur, hanya memejamkan satu mata bergantian.", "n3", 3700, .72, { rupa: ["tan", "#1b1b1b", "spiky", "o_armor_samurai", { item_tangan: "hh_pedang_api", sayap: "sy_gargoyle" }] }),
  seiya: N("Ksatria Surya", "スルヤ", "Ksatria berpedang es. Tenang, jarang bicara, tetapi hafal ribuan kanji dan tidak pernah salah jawab dua kali.", "n2", 3200, .8, { rupa: ["light", "#c9d6ff", "hr_kmid", "o_armor_samurai", { item_tangan: "hh_pedang_es", sayap: "sy_es" }] }),
  tsubasa: N("Jenderal Tirta", "ティルタ", "Jenderal bersayap malaikat, pengawal terkuat kerajaan. Yang pernah menang melawannya hanya satu orang: sang raja, dan itu pun lewat kuis.", "n1", 2600, .88, { rupa: ["light", "#fff3c4", "hr_kslick", "o_armor_samurai", { item_tangan: "hh_excalibur", sayap: "sy_malaikat" }] }),

  // ---- warga baru: ninja, putri, dan cowok-cowok keren ----
  ayame: N("Putri Ayunda", "アユンダ", "Dulu dia menyapu abu tungku di rumah tirinya, dan menghafal satu kanji tiap kali menyapu. Saat pesta festival, satu sandal kacanya tertinggal, dan satu kuis kanji membuatnya jadi putri.", "n3", 3900, .72, { rupa: ["light", "#f5d76e", "fh_putri_panjang", "o_kimono_biru"] }),
  kaede: N("Kunoichi Kenanga", "クナンガ", "Ninja wanita yang menyelinap ke perpustakaan kota hanya untuk membaca. Dia bilang tidak mencuri, hanya meminjam tanpa bilang-bilang.", "n2", 3300, .8, { rupa: ["light", "#1b1b2b", "hr_kninja", "o_haori_ninja", { item_tangan: "hh_kunai" }] }),
  hayate: N("Hadi", "ハディ", "Ninja pengantar surat yang sampai sebelum surat ditulis. Sayangnya, dia suka lupa isi suratnya.", "n3", 3600, .74, { rupa: ["medium", "#23232f", "hr_kmid", "o_haori_ninja", { item_tangan: "hh_shuriken" }] }),
  joon: N("Joko", "ジョコ", "Pelajar pindahan yang rambutnya selalu rapi, bahkan sehabis lari pagi. Dia menyebut itu 'disiplin', sementara semua orang menyebutnya sihir.", "n3", 3800, .72, { rupa: ["light", "#3b2a22", "hr_kcomma", "o_jas_navy"] }),
  minho: N("Mahesa", "マヘサ", "Model majalah yang diam-diam lebih suka membaca kamus. Fotonya di mana-mana, tetapi dia lebih bangga pada nilai kanjinya.", "n2", 3400, .78, { rupa: ["light", "#2b2b33", "hr_ktwoblock", "o2_jas_putih"] }),
  mio: N("Penyihir Mira", "ミラ", "Penyihir muda yang mantranya hanya jalan kalau kosakatanya benar. Pernah mengubah sepatu jadi kodok gara-gara salah partikel.", "n3", 3700, .74, { rupa: ["light", "#7c3aed", "fh_lurus_panjang", "o_jubah_penyihir", { item_tangan: "hh_tongkat_sihir" }] }),
  reina: N("Ksatria Reni", "レニ", "Ksatria wanita yang menjaga jalan utama Sendagi. Katanya, baju zirah itu berat, tapi lupa kosakata jauh lebih berat.", "n2", 3200, .8, { rupa: ["tan", "#8b1e2d", "fh_ponytail", "o_armor_besi", { item_tangan: "hh_pedang_es", sayap: "sy_es" }] }),
  kazuki: N("Kusuma", "クスマ", "Ronin yang meninggalkan kampung halaman untuk mencari katana terbaik. Ketemunya cuma kedai takoyaki, tapi dia merasa cukup.", "n2", 3300, .8, { rupa: ["medium", "#1b1b1b", "hr_kanime", "o_armor_samurai", { item_tangan: "hh_katana" }] }),
  sakurako: N("Sari", "サリ", "Idol keliling yang lagunya dibuat dari daftar kosakata N4. Penontonnya hafal liriknya, sekaligus lulus ujian.", "n4", 4200, .66, { rupa: ["light", "#3b82f6", "fh_kuncir_dua", "o2_pelaut"] }),
  haneul: N("Hanif", "ハニフ", "Barista yang menyeduh kopi sambil mengoreksi kosakata pelanggan. Rambutnya halus berkibar, dan senyumnya bikin antrean panjang.", "n3", 3800, .72, { rupa: ["light", "#6b4f3a", "hr_kfluffy", "o_sweater_krem"] }),
  seojun: N("Sakti", "サクティ", "Musisi jalanan bergitar yang menulis lagu cinta dengan partikel yang selalu benar. Banyak yang suka lagunya, sebagian karena partikelnya.", "n3", 3700, .73, { rupa: ["light", "#2b2b33", "hr_kwolf", "o_jaket_denim", { item_tangan: "hh_gitar" }] }),
  rei: N("Reza", "レザ", "Pendeta muda dari kuil gunung yang berjalan turun tiap pagi hanya untuk membeli manju. Rambutnya diikat rapi dan jarang bicara.", "n2", 3500, .78, { rupa: ["light", "#1b1b1b", "hr_kmanbun", "o_kimono_biru"] }),
  daehyun: N("Darma", "ダルマ", "Pengusaha muda yang tampil dengan jas putih setiap hari. Rahasia kesuksesannya: menghafal satu kata tiap rapat.", "n2", 3400, .79, { rupa: ["light", "#d9dde6", "hr_kpomp", "o2_jas_putih"] }),
  yuto: N("Yudha", "ユダ", "Mahasiswa pertukaran yang tidurnya di perpustakaan. Rambutnya belah tengah, dan nilai ujiannya tidak pernah di bawah 90.", "n3", 3700, .72, { rupa: ["light", "#4a3322", "hr_kmid", "o_hoodie_abu"] }),
  taeyang: N("Teguh", "トゥグ", "Penari jalanan yang gerakannya selalu pas dengan irama. Rambut slick-back-nya jadi ciri khas, dan orang menyebutnya 'si rapi'.", "n3", 3800, .72, { rupa: ["tan", "#20202a", "hr_kslick", "o_jas_navy"] }),

  // ---- warga desa (berkeliaran di Desa) ----
  takumi: N("Tarno", "タルノ", "Petani sawah yang bisa mengukur panen dari bunyi angin. Dia belajar bahasa Jepang formal hanya untuk menawar harga pupuk dengan sopan.", "n5", 5200, .58, { rupa: ["tan", "#2b2b2b", "short", "o_kemeja_kotak"] }),
  sakura: N("Nenek Sumi", "スミばあちゃん", "Berumur 87 tahun dan masih bisa mengalahkan cucunya di kartu kosakata. 'Otak itu seperti kebun,' katanya, 'rajin disiram, rajin berbuah.'", "n2", 3900, .76, { rupa: ["light", "#c9c9d0", "fh_cepol_atas", "o2_yukata_hijau"] }),
  haruto: N("Harun", "ハルン", "Nelayan kolam yang tidak pernah menangkap ikan. Dia datang untuk berpikir, dan pulang dengan sebuah ide.", "n4", 4400, .66, { rupa: ["medium", "#2a2f3a", "hr_kmid", "o_sweater_krem"] }),
  nao: N("Nia", "ニア", "Anak kecil penjual bunga yang menolak dipanggil 'adik'. Dia sudah hafal 800 kanji dan senang membuktikannya.", "n3", 4000, .7, { rupa: ["light", "#7a3a22", "fh_pixie", "o_hoodie_abu"] }),
  jiro: N("Jaya", "ジャヤ", "Pendaki yang sedang menuju arena bos. Sudah tiga kali kalah, dan tiga kali pula pulang membawa oleh-oleh dari desa.", "n3", 3800, .72, { rupa: ["tan", "#3a2a1a", "hr_kanime", "o_jaket_denim", { item_tangan: "hh_kapak" }] }),
  emi: N("Endang", "エンダン", "Bidan desa yang selalu membawa buku saku kosakata di apron. Dia bilang kata-kata baru lahir sama seperti bayi: butuh sabar.", "n4", 4300, .67, { rupa: ["light", "#3b2a20", "fh_ponytail", "o2_kemeja_putih"] }),
  kenta: N("Kresna", "クレスナ", "Pemuda pecandu game yang percaya level N1 bisa dicapai dengan grinding. Hasil: dia benar. Hanya makan waktu empat tahun.", "n2", 3600, .78, { rupa: ["light", "#1b1b1b", "hr_ktwoblock", "o_hoodie_abu"] }),
  tomoe: N("Tika", "ティカ", "Pembuat teh yang menuang dengan satu gerakan tanpa tumpah. Latihannya: setiap tamu harus menyebutkan satu kata baru sebelum cangkir terisi.", "n1", 3000, .84, { rupa: ["light", "#2b1d2b", "fh_lurus_panjang", "o_hakama_miko", { item_tangan: "hh_kipas" }] }),
};

export const WARGA = {
  istana: ["daiki", "ryu", "seiya", "tsubasa"],
  kerajaan: ["dewi", "fitri", "anggun", "kaito", "yuna", "ren", "hana", "sota", "mei", "daichi", "rika", "ayame", "kaede", "hayate", "joon", "minho", "mio", "reina", "kazuki"],
  desa: ["citra", "laras", "bunga", "takumi", "sakura", "haruto", "nao", "jiro", "emi", "kenta", "tomoe", "sakurako", "haneul", "seojun", "rei", "daehyun", "yuto", "taeyang"],
};

const CEWEK = /^(fh_|hr_(long|ponytail|bob|twin|bun|kputri)$)/;
const kar = (r) => ({ skinTone: r[0], hairColor: r[1], ...(CEWEK.test(r[2]) ? { body: "female" } : {}), equipped: { rambut: r[2], pakaian: r[3], ...(r[4] || {}) } });   // r[4] = perlengkapan: senjata (item_tangan), sayap, aura
/* warga ganti baju menurut jam: siang seragam kantor, malam dandan + aura. NPC cerita (berdiri di titiknya) tetap. */
const KANTOR = {
  c: { pakaian: ["o2_kemeja_putih", "o_jas_navy", "kemeja_navy", "oc_jas_abu", "oc_jas_biru_slim"], celana: ["clc_bahan_hitam", "clc_bahan_abu"], sepatu: ["shirose_sepatu", "shc_pantofel"] },
  w: { pakaian: ["gn_blouse_pita", "o2_kemeja_putih", "kemeja_navy", "o_jas_navy"], celana: ["rk_plisket_navy", "rk_panjang_hitam", "clc_bahan_hitam", "clc_bahan_abu"], sepatu: ["hl_pump_hitam", "hl_pump_nude"] },
};
const MALAM = {
  c: { pakaian: ["oc_jas_maroon", "oc_trench", "oc_kulit_rider", "oc_jas_putih", "o2_jaket_neon", "oc_hiphop_varsity"], celana: ["clc_bahan_hitam", "cl_kulit_hitam", "cl_jeans_hitam"], sepatu: ["shc_chelsea", "sh_neon_ungu", "shc_basket_retro"] },
  w: { pakaian: ["gn_gaun_malam_hitam", "gn_gaun_merah_pesta", "gn_gaun_pesta_biru", "gn_gaun_putri_pink", "gn_sweater_pink", "gn_blouse_pita"], celana: ["rk_mini_pink", "rk_jeans_mini", "rk_tartan_merah", "rk_tenis_putih"], sepatu: ["hl_pump_hitam", "hl_heels_tali_putih", "hl_boots_hak_putih"] },
};
const AURA = ["au_sakura", "au2_hati", "au_biru", "aura_ungu", "au2_tosca", "au2_emas_bintang", "au_pelangi", "au_galaxy", "au2_oranye", "au_es"];
export const CEWEK_LAIN = ["kaede"];   // cewek menurut ceritanya walau rambutnya model cowok
const SEMUA_WARGA = [...WARGA.kerajaan, ...WARGA.desa];
export const busanaAda = (id) => SEMUA_WARGA.includes(id) && !!NPC[id]?.rupa;
export function karBusana(id, waktu) {   // waktu: "siang" | "malam"
  const k = kar(NPC[id].rupa), i = SEMUA_WARGA.indexOf(id), j = CEWEK_LAIN.includes(id) || k.body === "female" ? "w" : "c";
  const set = (waktu === "malam" ? MALAM : KANTOR)[j], pilih = (l, geser = 0) => l[(i + geser) % l.length];
  const equipped = { rambut: k.equipped.rambut, pakaian: pilih(set.pakaian), celana: pilih(set.celana, 1), sepatu: pilih(set.sepatu),
    ...(waktu === "malam" ? { aura: pilih(AURA), ...(i % 4 === 0 ? { aksesori: "kacamata_hitam" } : {}) } : {}) };
  if (/^gn_gaun/.test(equipped.pakaian)) delete equipped.celana;   // gaun tidak pakai rok lagi
  return { ...k, ...(j === "w" ? { body: "female" } : {}), equipped };
}
/** Gambar SVG karakter NPC (hanya untuk NPC yang punya rupa) */
export const svgNpc = (id, waktu) => { const r = NPC[id]?.rupa; return r ? charSvg(waktu && busanaAda(id) ? karBusana(id, waktu) : kar(r)) : ""; };
/** Data lawan untuk duel (dipakai duel.js lewat window.__duelNpc) */
export const lawanNpc = (id) => { const n = NPC[id]; if (!n) return null; return { id: n.img ? id : "npc-" + id, nama: n.nama, jp: n.jp, lv: n.lv, wait: n.wait, akurasi: n.akurasi, ...(n.img ? { img: "npc3d-" + n.img } : { svg: svgNpc(id), kar: kar(n.rupa) }) }; };
