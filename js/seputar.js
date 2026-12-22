/* Seputar Jepang — panduan hidup & kerja di Jepang. Route: #lainnya (hub) dan #sj-<id> (isi).
 * Angka (gaji, biaya, upah minimum, aturan visa) berubah tiap tahun: tiap halaman diberi penanda "cek ulang". */
const BAGIAN = [
  ["🌱", "Buat yang baru mau ke Jepang", [
    ["cara", "✈️", "Cara ke Jepang: LPK vs Mandiri", "Langkah, kelebihan & kekurangan tiap jalur", "#3b82f6,#06b6d4"],
    ["gaji", "💴", "Gaji berapa?", "Upah minimum dan gaji per jam", "#16a34a,#84cc16"],
    ["biaya", "🏠", "Biaya hidup", "Sewa, makan, transport per kota", "#f59e0b,#f97316"],
    ["berkas", "📋", "Checklist berkas", "Yang perlu disiapkan dari Indonesia", "#8b5cf6,#ec4899"]]],
  ["🧭", "Sudah di Jepang", [
    ["aturan", "⚖️", "Peraturan Jepang", "Sepeda, sampah, merokok, part-time", "#0ea5e9,#6366f1"],
    ["halal", "🕌", "Halal / Haram produk", "Bahan yang harus diwaspadai", "#059669,#10b981"],
    ["ibadah", "🕌", "Tempat ibadah & makanan halal", "Masjid dan toko halal", "#14b8a6,#22c55e"],
    ["darurat", "🚨", "Nomor darurat & kalimat darurat", "Polisi, ambulans, kedutaan", "#ef4444,#f43f5e"],
    ["kirim", "💸", "Kirim uang ke Indonesia", "Kurs dan biaya transfer", "#eab308,#f59e0b"],
    ["cuaca", "🌦️", "Cuaca & musim", "Salju, sakura, musim hujan", "#38bdf8,#818cf8"]]],
  ["🧮", "Yang sudah paham Jepang", [
    ["pajak", "🧾", "Kalkulator pajak", "所得税 dan 住民税 per bulan", "#64748b,#334155", "info-gaji"],
    ["nenkin", "🏦", "Kalkulator Nenkin", "Uang pensiun cair 脱退一時金", "#7c3aed,#4f46e5", "info-nenkin"],
    ["lpk", "⭐", "Rekomendasi LPK & TSK", "Cara memilih yang terpercaya", "#f59e0b,#d97706"],
    ["kuliah", "🎓", "Kuliah sambil kerja di Jepang", "Belajar daring sambil bekerja", "#1e3a8a,#2563eb"]]],
  ["🗾", "Jelajah Jepang", [
    ["peta", "🗺️", "Peta Wisata", "Peta Jepang, tempat wisata, rencana perjalanan", "#0891b2,#0d9488", "peta"],
    ["budaya", "🎎", "Budaya Jepang", "Festival, etiket, makanan, tradisi, dan kehidupan sehari-hari", "", "budaya"],
    ["dialek", "🗣️", "Dialek", "Kenali dialek Jepang di berbagai daerah", "#c026d3,#9333ea", "dialek"],
    ["cerita", "📖", "Cerita & Berita", "Bacaan N5–N1, kata bisa diketuk", "#e11d48,#f97316", "cerita"]]],
];

const li = (a) => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
const tabel = (r) => `<table>${r.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("")}</table>`;
const CEK = `<p class="sj-cek">⚠️ Angka & aturan bisa berubah. Cek ulang ke sumber resmi (Kemnaker, KBRI Tokyo, imigrasi Jepang, pemda setempat) sebelum memutuskan.</p>`;

const ISI = {
  cara: ["Cara ke Jepang: LPK vs Mandiri", `
    <h3>Jalur LPK / P3MI</h3>
    ${li(["Daftar ke lembaga pelatihan resmi → belajar bahasa & skill → dicarikan perusahaan (kumiai / pemberi kerja).", "<b>Plus:</b> ada pembimbing, asrama, bahasa dilatih terstruktur, urusan berkas dibantu.", "<b>Minus:</b> ada biaya pelatihan/penempatan, harus teliti memilih lembaga, pilihan perusahaan lebih terbatas."])}
    <h3>Jalur Mandiri (SSW / Tokutei Ginou)</h3>
    ${li(["Lulus ujian skill bidang + tes bahasa (JFT-Basic A2 atau JLPT N4), lalu cari & melamar perusahaan sendiri.", "<b>Plus:</b> biaya lebih kecil, bebas memilih perusahaan dan daerah, gaji sama dengan pekerja Jepang.", "<b>Minus:</b> semua diurus sendiri, rawan penipuan broker, tidak ada pendamping."])}
    <h3>Langkah umum</h3>
    ${li(["Tentukan bidang (kaigo, pabrik makanan, konstruksi, dll.).", "Belajar bahasa sampai level yang disyaratkan.", "Ikut ujian skill & bahasa.", "Dapat perusahaan → kontrak → COE (在留資格認定証明書).", "Ajukan visa di kedutaan → berangkat."])}
    <p>Pemerintah Jepang sedang mengganti program magang lama (技能実習) dengan sistem baru (育成就労). Pastikan lembaga yang kamu pilih menjelaskan aturan terbaru.</p>${CEK}`],
  gaji: ["Gaji berapa?", `
    <p>Gaji pokok minimal mengikuti <b>upah minimum per jam</b> prefektur, yang naik tiap Oktober.</p>
    ${tabel([["Kisaran upah minimum", "sekitar ¥1.000–¥1.250 per jam (Tokyo & Kanagawa tertinggi, daerah pedesaan terendah)"], ["Gaji kotor SSW", "umumnya ¥170.000–¥230.000 per bulan, tergantung bidang, lembur, dan daerah"], ["Lembur", "wajib dibayar minimal 125% jam biasa; malam & hari libur lebih tinggi"], ["Bonus", "tidak semua perusahaan ada; tanyakan di kontrak"]])}
    <p>Yang kamu terima = gaji kotor − asuransi kesehatan − nenkin − asuransi kerja − pajak. Pakai <b>Kalkulator pajak</b> untuk perkiraan gaji bersih.</p>${CEK}`],
  biaya: ["Biaya hidup", `
    <p>Perkiraan per bulan untuk satu orang (di Tokyo lebih mahal, di daerah lebih murah):</p>
    ${tabel([["Sewa kamar / asrama", "¥20.000–¥70.000 (sering dipotong dari gaji)"], ["Listrik, gas, air", "¥8.000–¥15.000"], ["Makan (masak sendiri)", "¥20.000–¥40.000"], ["Transport", "¥5.000–¥15.000 (sepeda jauh lebih hemat)"], ["Pulsa / internet", "¥3.000–¥6.000"], ["Lain-lain", "¥10.000–¥20.000"]])}
    <p>Tips: masak sendiri, beli diskon sore di supermarket, bandingkan paket HP murah (MVNO), dan sisihkan untuk dikirim ke rumah.</p>${CEK}`],
  berkas: ["Checklist berkas", `
    ${li(["☐ Paspor (masa berlaku masih panjang)", "☐ KTP, Kartu Keluarga, akta kelahiran", "☐ Ijazah & transkrip nilai (asli + salinan)", "☐ SKCK", "☐ Surat keterangan sehat / medical check-up", "☐ Pas foto sesuai ukuran visa", "☐ Sertifikat bahasa (JFT-Basic / JLPT) & sertifikat skill", "☐ Kontrak kerja & COE dari perusahaan", "☐ Surat izin keluarga / sponsor jika diminta", "☐ Fotokopi semua dokumen + simpan versi digital", "☐ Tiket pesawat & uang saku awal"])}
    <p>Daftar tepatnya bisa beda tiap jalur & bidang. Tanya lembaga / perusahaanmu, lalu cocokkan dengan situs KBRI.</p>${CEK}`],
  aturan: ["Peraturan Jepang", `
    <h3>Sepeda</h3>${li(["Wajib lampu menyala malam hari, dan memakai helm (anjuran, kini berlaku untuk semua usia).", "Dilarang minum alkohol, main HP, atau bonceng sembarangan.", "Sepeda harus didaftarkan; parkir hanya di tempat parkir resmi."])}
    <h3>Sampah</h3>${li(["Dipilah: bisa dibakar, plastik, botol/kaleng, kertas, sampah besar.", "Dibuang sesuai jadwal & tempat, memakai kantong yang ditentukan kota.", "Salah buang = ditolak petugas dan ditegur tetangga."])}
    <h3>Merokok</h3>${li(["Banyak jalan & tempat umum melarang merokok; merokok hanya di area khusus.", "Puntung jangan dibuang sembarangan (denda)."])}
    <h3>Kerja & part-time</h3>${li(["SSW bekerja di bidang visanya saja; kerja sambilan di luar izin = pelanggaran visa.", "Pelajar boleh paruh waktu maksimal 28 jam per minggu dengan izin.", "Selalu bawa <b>kartu residen (在留カード)</b>."])}
    <h3>Lain-lain</h3>${li(["Lapor ke kantor kota paling lambat 14 hari setelah pindah alamat.", "Tenang di apartemen, terutama malam hari.", "Bayar pajak & asuransi tepat waktu."])}${CEK}`],
  halal: ["Halal / Haram produk", `
    <p>Label Jepang jarang menulis halal. Biasakan membaca bahan (原材料):</p>
    ${tabel([["豚 / ポーク / ラード", "babi / lemak babi — haram"], ["ゼラチン", "gelatin, sering dari babi — waspada"], ["みりん / 料理酒 / 日本酒", "mirin & sake masak mengandung alkohol"], ["エタノール / アルコール", "alkohol (sering sebagai pengawet)"], ["ワイン / ビール / リキュール", "minuman beralkohol"], ["エキス / 乳化剤 / 調味料", "ekstrak/pengemulsi/penyedap — asal bahan tidak jelas"], ["ベーコン / ハム / ソーセージ", "umumnya babi"]])}
    <p>Aman cenderung: sayur, nasi, telur, ikan polos. Saat ragu, tanya staf: 「豚肉は入っていますか？」(Apa ada babi?) atau 「アルコールは入っていますか？」(Apa ada alkohol?).</p>${CEK}`],
  ibadah: ["Tempat ibadah & makanan halal", `
    ${li(["Masjid besar: Tokyo Camii (Shibuya), Masjid Kobe, Masjid Nagoya, Masjid Otsuka, dan banyak musala kecil di kota besar.", "Cari lewat aplikasi seperti Muslim Pro, Halal Gourmet Japan, atau Google Maps (cari \"halal\" / \"mosque\").", "Toko halal (impor) ada di area Shin-Okubo & Ikebukuro (Tokyo), Osaka, dan kota besar lain; cek juga toko online.", "Restoran seafood, vegetarian, dan resto Indonesia/Turki/India relatif aman. Tanyakan tetap kandungan alkohol & kaldu."])}
    <p>Tanyakan ke komunitas Indonesia di daerahmu (PPI, pengajian, grup WhatsApp) untuk info terbaru jadwal salat Jumat dan toko halal terdekat.</p>${CEK}`],
  darurat: ["Nomor darurat & kalimat darurat", `
    ${tabel([["110", "Polisi (kecelakaan, kejahatan)"], ["119", "Ambulans & pemadam kebakaran"], ["118", "Penjaga pantai (kecelakaan laut)"], ["#7119", "Konsultasi medis darurat (di sebagian daerah)"], ["KBRI Tokyo", "Hubungi lewat situs resmi KBRI Tokyo / nomor hotline yang tertera di sana"]])}
    <h3>Kalimat penting</h3>
    ${tabel([["助けてください！", "Tasukete kudasai — Tolong!"], ["救急車をお願いします", "Kyūkyūsha o onegai shimasu — Tolong panggil ambulans"], ["火事です！", "Kaji desu — Ada kebakaran!"], ["泥棒です / 警察を呼んでください", "Dorobō desu / Keisatsu o yonde kudasai — Ada pencuri / Panggil polisi"], ["具合が悪いです", "Guai ga warui desu — Saya sakit"], ["地震です", "Jishin desu — Gempa"]])}
    <p>Saat menelepon 119 bilang dulu 「火事」(kebakaran) atau 「救急」(ambulans), lalu alamat & kondisi.</p>${CEK}`],
  kirim: ["Kirim uang ke Indonesia", `
    <p>Bandingkan <b>kurs</b> dan <b>biaya</b>, jangan hanya lihat biaya admin:</p>
    ${li(["Layanan remitansi daring (mis. Wise, Sentbe, dan sejenisnya): biasanya kurs lebih bagus & cepat.", "Transfer bank internasional (SWIFT): aman tapi biaya lebih tinggi.", "Kantor pos / konbini: praktis, biaya relatif tinggi.", "Selalu pakai penyedia berizin resmi; hindari kiriman lewat orang tak dikenal."])}
    <p>Tips: kirim sekali dalam jumlah lebih besar (biaya tetap), cek kurs lewat beberapa aplikasi sebelum kirim, dan simpan bukti transfer untuk laporan pajak.</p>${CEK}`],
  cuaca: ["Cuaca & musim", `
    ${tabel([["Maret–Mei (haru)", "Sejuk; sakura mekar akhir Maret–April"], ["Juni–pertengahan Juli", "Musim hujan (tsuyu), lembap"], ["Juli–Agustus", "Panas & lembap, 35°C+ di banyak kota; waspada sengatan panas"], ["Agustus–Oktober", "Musim topan; pantau peringatan"], ["Oktober–November", "Sejuk, daun musim gugur (momiji)"], ["Desember–Maret", "Dingin; salju lebat di Hokkaido, Tohoku, dan pesisir Laut Jepang"]])}
    <p>Tips: siapkan jaket tebal & pemanas, payung lipat, banyak minum saat musim panas, dan unduh aplikasi peringatan gempa/cuaca (mis. NHK World, Yurekuru Call).</p>${CEK}`],
  lpk: ["Rekomendasi LPK & TSK", `
    <p>Daftar rekomendasi lembaga <b>segera hadir</b>. Sampai itu, ini cara menilai LPK/TSK yang terpercaya:</p>
    ${li(["Terdaftar resmi di Kemnaker / izin P3MI yang bisa dicek.", "Biaya ditulis jelas di kontrak, tanpa biaya siluman.", "Tidak menjanjikan \"pasti berangkat\" atau gaji tidak masuk akal.", "Ada alumni yang bisa ditanya langsung.", "Tidak menahan ijazah/paspor sebagai jaminan.", "Jelas siapa perusahaan penerima & jenis visanya."])}`],
  kuliah: ["Kuliah sambil kerja di Jepang", `
    <p>Banyak pekerja Indonesia di Jepang melanjutkan belajar daring sambil bekerja (D3/S1 jarak jauh, kursus bahasa, sertifikasi). Pengalaman lengkap dari Bobby (TG Kaigo sambil D3 Bahasa Jepang UNTAG) <b>segera ditambahkan</b>.</p>
    ${li(["Atur jadwal: shift kerja dulu, belajar di jam tetap.", "Pilih program yang kuliahnya daring/asinkron.", "Jangan sampai mengganggu jam kerja atau izin visa.", "Manfaatkan JLPT/JFT untuk naik level kerja (mis. ke SSW tipe 2 atau kaigo fukushishi)."])}`],
};

const STYLE = `<style>
.sj{max-width:640px;margin:0 auto;padding:14px 14px 60px}.sj h2{font-size:1.15rem;margin:22px 0 10px;color:inherit}
.sj-k{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid var(--border);border-left:4px solid var(--pink);border-radius:18px;padding:12px 14px;margin:0 0 10px;color:var(--white);cursor:pointer;font:inherit;background:linear-gradient(135deg,rgba(255,255,255,.07),var(--navy-2) 70%);box-shadow:0 5px 14px rgba(0,0,0,.22)}
.sj-k i{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-style:normal;font-size:24px;background:var(--navy);border:1px solid var(--border)}
.sj-k span.t{display:flex;flex-direction:column;gap:2px;min-width:0}.sj-k b{font-size:1.02rem;font-weight:700}.sj-k small{font-size:.82rem;color:var(--gray)}.sj-k em{margin-left:auto;font-style:normal;font-size:1.5rem;color:var(--gray)}
.sj-k:hover{border-color:var(--pink)}
.sj-isi h3{margin:18px 0 6px;color:#b45309}.sj-isi ul{padding-left:20px;line-height:1.6}.sj-isi li{margin:3px 0}
.sj-isi table{width:100%;border-collapse:collapse;margin:8px 0}.sj-isi th,.sj-isi td{padding:8px 10px;border-bottom:1px solid rgba(128,140,170,.3);text-align:left;vertical-align:top}
.sj-isi th{width:38%;color:inherit}.sj-cek{background:rgba(245,158,11,.14);border-left:4px solid #f59e0b;padding:10px 12px;border-radius:8px;font-size:.88rem;margin-top:18px}
</style>`;

const hub = () => `${STYLE}<div class="sj"><div class="head" style="text-align:center"><div class="jp" style="font-size:2rem">日本</div><h1>Seputar Jepang</h1>
  <button class="btn" onclick="route('home')">← Beranda</button> <button class="btn ghost" onclick="import('./js/pilih-tujuan.js').then(m => m.tampilkanPilihan(true))">🧭 Tujuan</button></div>
  ${BAGIAN.map(([ik, jd, k]) => `<h2>${ik} ${jd}</h2>${k.map(([id, e, n, d, g, r]) => `
    <button class="sj-k" onclick="route('${r || "sj-" + id}')"><i>${e}</i><span class="t"><b>${n}</b><small>${d}</small></span><em>›</em></button>`).join("")}`).join("")}</div>`;

const halaman = (id) => { const [j, isi] = ISI[id]; return `${STYLE}<div class="sj"><button class="btn" onclick="route('lainnya')">← Seputar Jepang</button><h1 style="margin:14px 0">${j}</h1><div class="sj-isi">${isi}</div></div>`; };

export const LAINNYA_ROUTES = { lainnya: hub, ...Object.fromEntries(Object.keys(ISI).map(id => ["sj-" + id, () => halaman(id)])) };
export const SJ_NAMES = ["lainnya", ...Object.keys(ISI).map(id => "sj-" + id)];
