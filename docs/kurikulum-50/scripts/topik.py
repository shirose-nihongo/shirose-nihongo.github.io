"""Topik kosakata (untuk filter di web): Makanan & Minuman, Keluarga & Orang, dst.

Ditentukan dari arti Indonesia + bentuk katanya. Aturan dicek berurutan; yang pertama cocok dipakai.
Kata yang tidak cocok ke topik mana pun → '' (hanya tampil di "Semua").
"""
import re

TOPIK = [
    ('angka', 'Angka & Uang'),
    ('waktu', 'Waktu & Kalender'),
    ('makan', 'Makanan & Minuman'),
    ('orang', 'Keluarga & Orang'),
    ('sehat', 'Tubuh & Kesehatan'),
    ('baju', 'Pakaian & Warna'),
    ('alam', 'Cuaca, Alam & Hewan'),
    ('jalan', 'Transportasi & Arah'),
    ('tempat', 'Tempat & Kota'),
    ('rumah', 'Rumah & Barang'),
    ('kerja', 'Kerja & Sekolah'),
    ('hobi', 'Hobi, Acara & Internet'),
]

def _r(*kata):
    return re.compile(r'(?<![a-z])(' + '|'.join(kata) + r')(?![a-z])')

ATURAN = [
    ('waktu', None, re.compile(r'^(何|〜)?[\d０-９]*(月|日|年|分|時|時間|週|週間|か月|ヶ月|曜日|泊)(?![一-鿿])|^〜?[\d０-９]+(月|日|年|分|時|週|か月)')),
    ('angka', None, re.compile(r'^(何)?[\d０-９]|^〜[円個枚本台冊人回番階歳才つ]|^(一|二|三|四|五|六|七|八|九|十|百|千|万)(つ|人|円)?$')),
    ('angka', _r('yen', 'uang', 'harga', 'bayar\\w*', 'pembayaran', 'membayar', 'ongkir', 'ongkos', 'nominal', 'diskon', 'gratis',
                 'murah', 'mahal', 'nomor', 'tagihan', 'tabungan', 'gaji', 'potongan', 'kembalian',
                 'struk', 'kuitansi', 'dompet', 'atm', 'rekening', 'transfer', 'tunai'), None),
    ('waktu', _r('hari', 'bulan', 'tahun', 'minggu', 'jam', 'menit', 'detik', 'pagi', 'siang', 'sore', 'malam', 'kemarin', 'besok', 'lusa',
                 'sekarang', 'nanti', 'tadi', 'tanggal', 'kalender', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu',
                 'januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember',
                 'musim', 'musim semi', 'musim panas', 'musim gugur', 'musim dingin', 'ulang tahun', 'jadwal', 'waktu', 'sebelum', 'sesudah',
                 'setelah', 'akhir pekan', 'libur', 'liburan', 'pukul', 'tengah malam', 'dini hari', 'zaman', 'masa', 'abad'), None),
    ('makan', _r('makan\\w*', 'makanan', 'minum\\w*', 'minuman', 'masak\\w*', 'masakan', 'rasa', 'enak', 'lezat', 'pedas', 'manis', 'asin', 'asam',
                 'pahit', 'lapar', 'haus', 'nasi', 'roti', 'daging', 'ikan', 'sayur\\w*', 'buah-buahan', 'apel', 'jeruk', 'pisang', 'stroberi',
                 'semangka', 'telur', 'susu', 'teh', 'kopi', 'jus', 'air minum', 'bir', 'sake', 'gula', 'garam', 'lada', 'kecap', 'saus',
                 'mayones', 'minyak', 'cuka', 'miso', 'sup', 'mi', 'ramen', 'udon', 'soba', 'sushi', 'kare', 'tempura', 'bento', 'onigiri',
                 'kue', 'permen', 'cokelat', 'es krim', 'camilan', 'jajanan', 'kedelai', 'ayam', 'sapi', 'babi', 'udang',
                 'restoran', 'kafe', 'kantin', 'menu', 'sarapan', 'bumbu', 'sendok', 'garpu', 'sumpit', 'piring', 'mangkuk', 'gelas',
                 'cangkir', 'halal', 'vegetarian', 'kenyang', 'porsi', 'pesan makanan', 'tomat', 'bawang', 'kentang', 'wortel', 'kubis',
                 'jamur', 'beras', 'tepung', 'selai', 'mentega', 'keju', 'yogurt', 'sosis', 'ham', 'salad', 'pizza', 'hamburger', 'roti lapis',
                 'nasi kotak', 'lauk', 'goreng\\w*', 'rebus', 'panggang', 'kukus', 'iris', 'potong'), None),
    ('orang', _r('ayah', 'ibu', 'bapak', 'kakak', 'adik', 'kakek', 'nenek', 'paman', 'bibi', 'sepupu', 'keluarga', 'anak', 'anak-anak', 'suami',
                 'istri', 'saudara', 'orang tua', 'bayi', 'teman', 'sahabat', 'pacar', 'kekasih', 'tetangga', 'orang', 'pria', 'wanita',
                 'laki-laki', 'perempuan', 'saya', 'aku', 'siapa', 'nama',
                 'umur', 'usia', 'tamu', 'pelanggan', 'penggemar', 'senior', 'junior', 'atasan', 'bawahan', 'rekan\\w*', 'kenalan',
                 'pengantin', 'kewarganegaraan', 'warga', 'penduduk', 'tuan', 'nyonya', 'nona', 'remaja', 'dewasa', 'lansia', 'cucu'), None),
    ('sehat', _r('sakit', 'nyeri', 'obat', 'demam', 'flu', 'batuk', 'pilek', 'luka', 'sehat', 'kesehatan', 'rumah sakit', 'klinik', 'apotek',
                 'dokter', 'perawat', 'suster', 'kepala', 'mata', 'telinga', 'hidung', 'mulut', 'gigi', 'leher', 'bahu', 'tangan', 'jari',
                 'kaki', 'perut', 'punggung', 'pinggang', 'dada', 'badan', 'tubuh', 'rambut', 'kulit', 'darah', 'jantung', 'alergi',
                 'pusing', 'mual', 'diare', 'patah tulang', 'pingsan', 'rawat inap', 'periksa', 'pemeriksaan', 'suntik', 'vaksin', 'masker',
                 'stres', 'lelah', 'capek', 'tidur', 'diet', 'berat badan', 'tinggi badan', 'asuransi kesehatan',
                 'ambulans', 'gejala', 'penyakit', 'kapsul', 'resep', 'salep', 'plester', 'perban', 'menjenguk'), None),
    ('baju', _r('baju', 'pakaian', 'kemeja', 'kaos', 'celana', 'rok', 'gaun', 'jaket', 'mantel', 'sweter', 'jas', 'dasi', 'sepatu', 'sandal',
                 'kaus kaki', 'topi', 'sarung tangan', 'syal', 'ikat pinggang', 'kacamata', 'jam tangan', 'tas', 'ransel', 'payung', 'kauskaki', 'kamarpas', 'pakaian', 'mengenakan',
                 'seragam', 'kimono', 'yukata', 'piyama', 'warna', 'merah', 'biru', 'kuning', 'hijau', 'putih', 'hitam', 'cokelat muda',
                 'ungu', 'merah muda', 'abu-abu', 'oranye', 'ukuran', 'motif', 'polos', 'aksesori', 'kalung', 'cincin', 'anting'), None),
    ('alam', _r('cuaca', 'hujan', 'salju', 'cerah', 'berawan', 'mendung', 'angin', 'badai', 'topan', 'gempa\\w*', 'tsunami', 'banjir',
                 'petir', 'suhu', 'derajat', 'panas', 'dingin', 'hangat', 'lembap', 'kemarau', 'langit', 'matahari', 'bulan purnama',
                 'bintang', 'awan', 'gunung', 'laut', 'pantai', 'sungai', 'danau', 'hutan', 'pohon', 'bunga', 'sakura', 'daun', 'rumput',
                 'alam', 'pemandangan', 'hewan', 'binatang', 'anjing', 'kucing', 'burung', 'ikan mas', 'kelinci', 'kuda', 'sapi perah',
                 'monyet', 'beruang', 'gajah', 'panda', 'singa', 'harimau', 'jerapah', 'rusa', 'ular', 'serangga', 'nyamuk', 'kebun binatang',
                 'evakuasi', 'bencana', 'peringatan', 'lingkungan', 'daur ulang', 'sampah', 'pencegahan bencana'), None),
    ('jalan', _r('kereta', 'kereta api', 'shinkansen', 'bus', 'mobil', 'taksi', 'sepeda', 'motor', 'pesawat', 'kapal', 'perahu', 'stasiun',
                 'halte', 'bandara', 'pelabuhan', 'tiket', 'peron', 'jalur', 'transit', 'pindah', 'naik', 'turun', 'berangkat\\w*',
                 'tiba', 'sampai', 'jalan', 'jalan kaki', 'jalan raya', 'persimpangan', 'lampu lalu lintas', 'lampu merah', 'penyeberangan',
                 'jembatan', 'terowongan', 'belok', 'lurus', 'kanan', 'kiri', 'depan', 'belakang', 'samping', 'sebelah', 'atas', 'bawah',
                 'dekat', 'jauh', 'jalankaki', 'pejalankaki', 'kursi', 'gerbang tiket', 'pintu selatan', 'pintu utara', 'pintu timur', 'pintu barat', 'utara', 'selatan', 'timur', 'barat', 'arah', 'peta', 'rute', 'tersesat', 'macet',
                 'parkir', 'sim', 'mengemudi', 'pengemudi', 'lalu lintas', 'kursi prioritas', 'gerbong', 'ekspres', 'kereta lokal'), None),
    ('tempat', _r('toko', 'minimarket', 'konbini', 'supermarket', 'pasar', 'mal', 'bank', 'kantor pos', 'perpustakaan', 'museum',
                 'taman', 'kuil', 'jinja', 'gereja', 'masjid', 'kota', 'desa', 'negara', 'luar negeri', 'jepang', 'indonesia', 'tokyo',
                 'osaka', 'kyoto', 'prefektur', 'kampung halaman', 'gedung', 'bangunan', 'hotel', 'penginapan', 'bioskop', 'salon',
                 'barbershop', 'pangkas rambut', 'laundry', 'binatu', 'pom bensin', 'kantor polisi', 'pos polisi', 'balai kota',
                 'kantor kelurahan', 'kantor imigrasi', 'imigrasi', 'kedutaan', 'alamat', 'ibukota', 'mesin penjual', 'lingkungan sekitar',
                 'pusat kota', 'daerah', 'wilayah', 'pemandian', 'onsen', 'kolam renang', 'lapangan', 'stadion', 'gym', 'pusat kebugaran',
                 'tempat wisata', 'pusat perbelanjaan', 'toserba'), None),
    ('rumah', _r('rumah', 'kamar', 'kamar mandi', 'toilet', 'dapur', 'ruang tamu', 'apartemen', 'asrama', 'kos', 'pindahan', 'sewa',
                 'pemilik', 'meja', 'kursi', 'tempat tidur', 'kasur', 'futon', 'bantal', 'selimut', 'lemari', 'rak', 'jendela', 'pintu',
                 'tangga', 'lantai', 'dinding', 'atap', 'balkon', 'kunci', 'lampu', 'listrik', 'kasur', 'langitlangit', 'kendali', 'pemadaman', 'kulkas', 'lemari es', 'mesin cuci', 'ac', 'pemanas',
                 'kipas', 'televisi', 'tv', 'microwave', 'oven', 'kompor', 'dispenser', 'ketel', 'panci', 'wajan', 'pisau', 'gunting',
                 'tisu', 'handuk', 'sabun', 'sampo', 'sikat gigi', 'pasta gigi', 'cermin', 'jam', 'jam dinding', 'buku', 'pena', 'pensil',
                 'penghapus', 'kertas', 'kotak', 'barang', 'benda', 'perabot', 'alat', 'baterai', 'kabel', 'kantong', 'plastik', 'botol',
                 'kardus', 'paket', 'surat', 'amplop', 'perangko', 'kartupos', 'kartu', 'kartu identitas', 'paspor', 'dokumen', 'formulir', 'kotak surat',
                 'bersih\\w*', 'mencuci', 'menyapu', 'membuang', 'cucian', 'jemur\\w*'), None),
    ('kerja', _r('kerja', 'bekerja', 'pekerjaan', 'pekerja', 'karyawan', 'pegawai', 'kantor', 'perusahaan', 'pabrik', 'rapat', 'laporan',
                 'melaporkan', 'atasan', 'shift', 'lembur', 'gaji', 'cuti', 'izin', 'wawancara', 'lamaran', 'melamar', 'kontrak', 'tugas',
                 'proyek', 'dokumen kerja', 'alat kerja', 'kasir', 'bahasajepang', 'produk', 'pelanggan', 'layanan', 'instruksi', 'aturan', 'peraturan',
                 'sekolah', 'kelas', 'pelajaran', 'belajar', 'mempelajari', 'ujian', 'tes', 'kursus', 'les', 'guru', 'murid', 'siswa',
                 'mahasiswa', 'universitas', 'kampus', 'pr', 'pekerjaan rumah', 'buku pelajaran', 'kamus', 'bahasa', 'bahasa jepang',
                 'kanji', 'hiragana', 'katakana', 'lulus', 'gagal', 'nilai', 'sertifikat', 'kualifikasi', 'profesi', 'magang', 'pelatihan',
                 'paruh waktu', 'part time', 'arubaito', 'pensiun', 'pemimpin', 'manajer', 'direktur', 'presentasi', 'pendapat', 'usulan',
                 'diskusi', 'menjelaskan', 'mengajar', 'menghafal', 'mengingat', 'latihan', 'berlatih', 'pulang cepat', 'terlambat',
                 'absen', 'hadir', 'kesalahan', 'masalah', 'perbaikan', 'memperbaiki'), None),
    ('hobi', _r('hobi', 'olahraga', 'tablet', 'film', 'musik', 'lagu', 'bernyanyi', 'menyanyi', 'menari', 'berdansa', 'tarian', 'olahraga', 'sepak bola', 'bola',
                 'bisbol', 'basket', 'tenis', 'renang', 'berenang', 'lari', 'mendaki', 'memancing', 'berkemah', 'game', 'permainan',
                 'bermain', 'main', 'membaca', 'menggambar', 'gambar', 'lukisan', 'foto', 'memotret', 'kamera', 'wisata', 'jalan-jalan',
                 'perjalanan', 'traveling', 'liburan', 'festival', 'perayaan', 'pesta', 'acara', 'upacara', 'pernikahan', 'nikah',
                 'pemakaman', 'melayat', 'hadiah', 'oleh-oleh', 'kado', 'tradisi', 'kembang api', 'hanami', 'karaoke', 'konser',
                 'drama', 'anime', 'manga', 'komik', 'novel', 'majalah', 'koran', 'berita', 'televisi', 'internet', 'sns', 'aplikasi',
                 'smartphone', 'ponsel', 'hp', 'telepon', 'menelepon', 'email', 'surel', 'pesan', 'chat', 'kirim pesan', 'unggah',
                 'mengunggah', 'unduh', 'video', 'situs', 'website', 'kata sandi', 'akun', 'komputer', 'laptop', 'belanja online',
                 'belanja', 'berbelanja', 'janji', 'janjian', 'bertemu', 'kencan', 'ulang tahun'), None),
]

ATURAN.append(('makan', _r(*['kari', 'kola', 'yoghurt', 'sereal', 'selada', 'burger', 'santan', 'kepiting', 'cumi-cumi', 'cumi', 'simping', 'kerang', 'piza', 'puding', 'kacang', 'anggur', 'dashi', 'kaldu', 'rempah-rempah', 'rempah', 'teriyaki', 'kroket', 'korokke', 'sedotan', 'bir', 'draftbeer', 'alkohol', 'bersulang', 'berpuasa', 'ramadan', 'rokok', 'sake']), None))
ATURAN.append(('alam', _r(*['kera', 'tupai', 'penguin', 'ubur-ubur', 'tonggeret', 'kenikir', 'api', 'pulau', 'dataran', 'laut']), None))
ATURAN.append(('hobi', _r(*['ski', 'hiking', 'snorkeling', 'bersepeda', 'pertunjukan', 'joging', 'karate', 'pertandingan', 'piano', 'gitar', 'bulutangkis', 'aikido', 'yoga', 'mainan', 'lomba', 'pidato', 'kompetisi', 'peragaan', 'dumbel', 'gulat', 'pachinko', 'fesyen', 'pameran', 'tenda', 'klub', 'boneka', 'radio', 'dvd', 'cd', 'kenangan', 'mimpi', 'pertukaran', 'kebudayaan', 'agama', 'kristen', 'islam', 'omamori', 'patung', 'stempel', 'sns', 'wi-fi', 'wifi', 'pertemanan', 'bermain-main', 'baca', 'dunia']), None))
ATURAN.append(('rumah', _r(*['stapler', 'laci', 'sofa', 'serambi', 'beranda', 'pekarangan', 'halaman', 'kondominium', 'mebel', 'furnitur', 'setrika', 'karpet', 'keranjang', 'tali', 'label', 'lilin', 'kaca', 'selang', 'obeng', 'helm', 'saputangan', 'penutup', 'tutup', 'tombol', 'gas', 'notes', 'catatan', 'notes', 'pengisidaya', 'baterai', 'sharedhouse', 'noda', 'modecuci', 'loker', 'kondisioner']), None))
ATURAN.append(('sehat', _r(*['tenggorokan', 'influenza', 'jenggot', 'wajah', 'muka', 'lambung', 'bersin', 'lengan', 'kumur-kumur', 'kumur', 'norovirus', 'poni']), None))
ATURAN.append(('orang', _r(*['penyanyi', 'pelukis', 'staf', 'peserta', 'petugas', 'anggota', 'wisatawan', 'turis', 'pencuri', 'pemandu', 'profesional', 'jeniskelamin', 'kita', 'kami', 'vendor', 'produsen']), None))
ATURAN.append(('waktu', _r(*['a\\\\.m', 'p\\\\.m', 'goldenweek', 'goldenweek', 'seharian', 'akhir-akhir', 'terakhir', 'awalnya', 'pertama-tama', 'lebih awal']), None))
ATURAN.append(('jalan', _r(*['eskalator', 'lift', 'ruangtunggu', 'tujuan', 'pemberhentian', 'ban', 'sisi', 'pengiriman']), None))
ATURAN.append(('tempat', _r(*['departmentstore', 'departmentstore', 'hokkaido', 'nikko', 'nagano', 'hiroshima', 'toyama', 'menara', 'aula', 'outlet', 'outletmall', 'akuarium', 'seaworld', 'planetarium', 'resor', 'disneyland', 'agen', 'tatausaha', 'konter', 'loket', 'lobi', 'myanmar', 'thailand', 'brazil', 'vietnam', 'hanoi', 'kamboja', 'filipina', 'mongolia', 'tiongkok', 'cina', 'nepal', 'asia', 'dunia']), None))
ATURAN.append(('kerja', _r(*['pemrograman', 'teknologi', 'proyektor', 'fotokopi', 'fotokopi', 'faksimile', 'pengucapan', 'percakapan', 'makna', 'konsultasi', 'pertanyaan', 'prosedur', 'registrasi', 'pendaftaran', 'industri', 'teknik', 'ilmupengetahuan', 'tim', 'desain', 'model', 'orientasi', 'pengenalan', 'cetak', 'pamflet', 'visa']), None))
ATURAN.append(('angka', _r(*['tarif', 'biaya', 'berbayar', 'gratis', 'voucer', 'kupon', 'resi', 'obral', 'sale', 'setengah', 'gram', 'meter', 'milimeter', 'sentimeter', 'tip']), None))
URUT = ['makan', 'waktu', 'angka', 'jalan', 'tempat', 'alam', 'baju', 'sehat', 'orang', 'kerja', 'hobi', 'rumah']
ATURAN.sort(key=lambda a: (URUT.index(a[0]), a[2] is None))

# frasa yang harus dibaca utuh (supaya 'kaki' di 'jalan kaki' tidak jadi Tubuh, 'ibu' di 'ibu kota' tidak jadi Keluarga, …)
GABUNG = {'jalan kaki': 'jalankaki', 'pejalan kaki': 'pejalankaki', 'kaus kaki': 'kauskaki', 'ibu kota': 'ibukota',
          'bahasa ibu': 'bahasaibu', 'langit-langit': 'langitlangit', 'kamar pas': 'kamarpas', 'kartu pos': 'kartupos',
          'tempat duduk': 'kursi', 'tempat tidur': 'kasur', 'bahasa jepang': 'bahasajepang', 'kamar kecil': 'toilet',
          'sawi putih': 'sayur', 'tisu toilet': 'tisu', 'sarung tangan kerja': 'alat kerja', 'kendali jarak jauh': 'kendali', 'bulu tangkis': 'bulutangkis', 'media sosial': 'sns', 'agen real estat': 'tempat agen', 'ruang tunggu': 'ruangtunggu', 'jenis kelamin': 'jeniskelamin', 'golden week': 'goldenweek', 'ilmu pengetahuan': 'ilmupengetahuan', 'department store': 'departmentstore', 'mesin fotokopi': 'fotokopi', 'tata usaha': 'tatausaha', 'pengisi daya': 'pengisidaya', 'mode cuci': 'modecuci', 'kertas tempel': 'notes'}

# koreksi manual untuk kata yang aturannya meleset
MANUAL = {'茶色': 'baju', 'カーキ': 'baju', '朝礼': 'kerja', '痛み止め': 'sehat', '生ごみ': 'alam', 'ラマダン': 'hobi', '豆腐': 'makan', 'デザート': 'makan', 'ウミネコ': 'alam', '浴衣': 'baju', '曲がったところ': 'jalan', '解熱剤': 'sehat', '空気入れ': '', '七夕': 'hobi', '暖房': 'rumah', 'いす': 'rumah', '両面': '', 'くれる': '', '〜中（休み中）': '', '閉じる': '', '上がる': '', 'きれい（な）': '', '歯ブラシ': 'rumah', 'バリカン': 'tempat', 'ドライヤー': 'rumah', '口に当てる': 'sehat', 'はやす（ひげをはやす）': 'sehat', 'ソンクラーン': 'hobi', 'お茶をいれる': 'makan', '掃除機': 'rumah', '畳': 'rumah', '缶': 'rumah', 'のり': 'rumah', 'ガムテープ': 'rumah', '電卓': 'rumah', '懐中電灯': 'rumah', '更衣室': 'rumah', '給湯室': 'rumah', '倉庫': 'rumah', '容器': 'rumah', '布': 'rumah', 'シール': 'rumah', '中身': 'rumah', 'ふせん': 'rumah', 'ホチキス': 'rumah', '引き出し': 'rumah', 'ソファ': 'rumah', '家具': 'rumah', 'アイロン': 'rumah', 'カーペット': 'rumah', 'かご': 'rumah', 'ひも': 'rumah', 'ろうそく': 'rumah', 'ガラス': 'rumah', 'ホース': 'rumah', '骨': 'sehat', 'レントゲン': 'sehat', '用量': 'sehat', 'おう吐': 'sehat', '予防接種': 'sehat', '消毒液': 'sehat', '出産': 'sehat', '傷': 'sehat', 'のど': 'sehat', 'インフルエンザ': 'sehat', 'ひげ': 'sehat', '顔': 'sehat', '胃': 'sehat', 'くしゃみ': 'sehat', '腕': 'sehat', 'うがい': 'sehat', 'ノロウイルス': 'sehat', '雷': 'alam', '丘': 'alam', '砂漠': 'alam', '頂上': 'alam', '畑': 'alam', '火災': 'alam', '揺れ': 'alam', '煙': 'alam', '鉢植え': 'alam', '火': 'alam', '島': 'alam', '高原': 'alam', 'サル': 'alam', 'リス': 'alam', 'ペンギン': 'alam', 'クラゲ': 'alam', 'セミ': 'alam', 'コスモス': 'alam', '梅干し': 'makan', '梅': 'makan', '唐揚げ': 'makan', '名物': 'makan', '梨': 'makan', '小麦': 'makan', 'お弁当': 'makan', '生': 'makan', 'めん': 'makan', 'バーベキュー': 'makan', 'カレー': 'makan', 'コーラ': 'makan', 'ヨーグルト': 'makan', 'シリアル': 'makan', 'サラダ': 'makan', 'コロッケ': 'makan', 'てりやき': 'makan', 'ハンバーガー': 'makan', '〜バーガー': 'makan', 'ココナッツミルク': 'makan', 'スパイス': 'makan', '生ビール': 'makan', 'イカ': 'makan', 'ホタテ': 'makan', 'ワイン': 'makan', 'カニ': 'makan', 'ピーナッツ': 'makan', 'ピザ': 'makan', 'プリン': 'makan', 'だし': 'makan', 'ナッツ': 'makan', '落花生': 'makan', '貝': 'makan', 'アルコール': 'makan', '乾杯': 'makan', 'たばこ': 'makan', '水': 'makan', '調理方法': 'makan', '材料': 'makan', '沖縄': 'tempat', '奈良': 'tempat', '〜区（南区）': 'tempat', 'お城': 'tempat', '施設': 'tempat', '消防署': 'tempat', 'デパート': 'tempat', '北海道': 'tempat', '日光': 'tempat', '長野': 'tempat', '広島': 'tempat', '富山': 'tempat', 'ディズニーランド': 'tempat', '水族館': 'tempat', 'スキー場': 'tempat', '公民館': 'tempat', 'ホール': 'tempat', 'ロビー': 'tempat', 'タワー': 'tempat', 'アウトレットモール': 'tempat', '不動産屋': 'tempat', '事務室': 'tempat', '窓口': 'tempat', '待合室': 'tempat', 'プラネタリウム': 'tempat', '中国': 'tempat', 'ミャンマー': 'tempat', 'タイ': 'tempat', 'ブラジル': 'tempat', 'ベトナム': 'tempat', 'ハノイ': 'tempat', 'フエ': 'tempat', 'カンボジア': 'tempat', 'フィリピン': 'tempat', 'モンゴル': 'tempat', 'ネパール': 'tempat', 'アジア': 'tempat', '総合福祉センター': 'tempat', '入浴施設': 'tempat', '喫煙所': 'tempat', '俳優': 'orang', '親戚': 'orang', '農家': 'orang', '若者': 'orang', '歌手': 'orang', 'スタッフ': 'orang', '画家': 'orang', '観光客': 'orang', '泥棒': 'orang', 'ガイド': 'orang', 'メンバー': 'orang', '参加者': 'orang', '係員': 'orang', '職人': 'orang', '私たち': 'orang', 'みなさん': 'orang', '業者': 'orang', 'メーカー': 'orang', 'オーケストラ': 'hobi', '演技': 'hobi', 'ステージ': 'hobi', '作品': 'hobi', '彫刻': 'hobi', '披露宴': 'hobi', '飾り': 'hobi', '飾りつけ': 'hobi', 'スキー': 'hobi', 'ハイキング': 'hobi', 'シュノーケリング': 'hobi', 'サイクリング': 'hobi', 'ショー': 'hobi', '読書': 'hobi', 'パチンコ': 'hobi', 'ジョギング': 'hobi', '空手': 'hobi', '試合': 'hobi', 'おもちゃ': 'hobi', 'ピアノ': 'hobi', 'ギター': 'hobi', 'バドミントン': 'hobi', '合気道': 'hobi', 'ヨガ': 'hobi', 'スピーチコンテスト': 'hobi', '〜コンテスト': 'hobi', '〜大会': 'hobi', 'ファッションショー': 'hobi', 'スタンプラリー': 'hobi', 'プロレス': 'hobi', 'DVD': 'hobi', 'CD': 'hobi', 'ラジオ': 'hobi', 'サークル': 'hobi', 'SNS': 'hobi', '友だちリクエスト': 'hobi', 'Wi-Fi': 'hobi', '人形': 'hobi', 'お守り': 'hobi', 'テント': 'hobi', 'ダンベル': 'hobi', 'ゴールデンウィーク': 'hobi', '事故': 'jalan', '人身事故': 'jalan', 'エスカレーター': 'jalan', 'エレベーター': 'jalan', '〜行き': 'jalan', '終点': 'jalan', '反対側': 'jalan', 'タイヤ': 'jalan', 'ヘルメット': 'jalan', '配送': 'jalan', '消費税': 'angka', '暗証番号': 'angka', '予算': 'angka', '予算オーバー': 'angka', '料金': 'angka', '別料金': 'angka', '有料': 'angka', '費用': 'angka', '参加費': 'angka', 'クーポン': 'angka', 'レシート': 'angka', 'チップ': 'angka', '〜g': 'angka', '〜mm': 'angka', '〜m（4m）': 'angka', '〜cm（24.5cm）': 'angka', '何歳': 'angka', '何個': 'angka', '何回': 'angka', 'いくつ': 'angka', '半分': 'angka', '〜桁（4桁）': 'angka', '個数': 'angka', '枚数': 'angka', '利用明細／ご利用明細': 'angka', '〜点（3点）': 'angka', 'プログラミング': 'kerja', 'IT': 'kerja', 'プロジェクタ': 'kerja', 'コピー': 'kerja', 'コピー機': 'kerja', 'FAX': 'kerja', '発音': 'kerja', '会話': 'kerja', '意味': 'kerja', '文字': 'kerja', '翻訳': 'kerja', '募集': 'kerja', '総務': 'kerja', '担当': 'kerja', '入門': 'kerja', '上級': 'kerja', 'オリエンテーション': 'kerja', 'プリントアウト': 'kerja', 'パンフレット': 'kerja', '相談': 'kerja', '質問': 'kerja', '手続き': 'kerja', '申し込み': 'kerja', '技術': 'kerja', '科学': 'kerja', '工業': 'kerja', '建設': 'kerja', '点検': 'kerja', '整備': 'kerja', 'トレーナー': 'kerja', '午前': 'waktu', '午後': 'waktu', '一日中': 'waktu', '最近': 'waktu', '現在': 'waktu', '現代': 'waktu', '西暦': 'waktu', '最初': 'waktu', '最後': 'waktu', '次回': 'waktu', '今回': 'waktu', '今度': 'waktu', '早め': 'waktu', '吐き気': 'sehat', '二日酔い': 'sehat', 'カット': 'tempat', '屋台': 'makan', '寝袋': 'hobi', '主任': 'kerja', 'シャンプー台': 'tempat', 'こちら': '', '居間': 'rumah', '申す': '', '外国人登録証': 'rumah', '〜のこと（私のこと）': '', '招き猫': 'hobi', '昆布': 'makan', 'すごい': '', 'のせる': '', '手元': '', '餃子': 'makan', '着物': 'baju', '連絡先': '', '勤め先／お勤め先': 'kerja', '市民病院': 'sehat', '交通手段': 'jalan', '何冊': 'angka', '楽にする': '', '〜のうち（15点のうち）': '', '魔よけ': '', '物産コーナー': 'tempat', '絞り込み': 'hobi', '〜以外（仕事以外）': '', 'インフォメーションカウンター': 'tempat', '〜禁止（撮影禁止）': '', '〜方（読み方）': '', 'おめでたい': '', 'トースター': 'rumah', 'かつぐ': '', 'なる（休みになる）': '', '香典袋': 'hobi', '8階': 'jalan', 
          '玄関': 'rumah', '非常口': 'rumah', '入口': 'rumah', '出口': 'rumah', 'おみこし': 'hobi', '太鼓': 'hobi', '自動販売機': 'tempat',
          'スマホ修理店': 'hobi', 'フラッシュ': 'hobi', 'イルミネーション': 'hobi', '試着室': 'baju', '洗濯': 'rumah', '袋': 'rumah',
          'つゆ': 'makan', '油を差す': 'kerja', '乗り物': 'hobi', '先着順': '', '所属': 'kerja', '取って来る': '', '入館': 'tempat',
          '店員': 'kerja', 'レジ': 'tempat', '会計': 'angka', '会計／お会計': 'angka', '露天風呂': 'tempat', '休憩所': 'kerja',
          'クリーニング': 'tempat', 'クリーニング店': 'tempat', '冷房': 'rumah', 'アイス': 'makan', '扇風機': 'rumah', '電源': 'rumah'}

def topik(w):
    # ungkapan & kata keterangan punya chip sendiri; topik hanya untuk kata benda/kerja/sifat
    if w.get('jenis') in ('UNG', 'KET'): return ''
    kata = str(w.get('kata', ''))
    if kata in MANUAL: return MANUAL[kata]
    arti = ' ' + re.sub(r'[（）()…,.;:!?「」"“”/]', ' ', str(w.get('arti', '')).lower()) + ' '
    for a, b in GABUNG.items(): arti = arti.replace(a, b)
    for kode, rx_arti, rx_kata in ATURAN:
        if rx_kata is not None and rx_kata.search(kata): return kode
        if rx_arti is not None and rx_arti.search(arti): return kode
    return ''
