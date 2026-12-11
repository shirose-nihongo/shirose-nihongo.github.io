# Paket -q2 Construction (3 modul). ORIGINAL LEARNING CONTENT Shirose berdasarkan modul; perlu review ahli.
import json
C = {
"b1s1": [
("Siapa yang mengatur proses, mutu, keselamatan, dan lingkungan satu proyek?","Kontraktor utama","Subkontraktor khusus","Pemesan","Mandor tiap regu","Subkontraktor mengerjakan jenis pekerjaannya.","Kerja bertingkat."),
("Seorang pekerja belum paham arahan mandor. Sikap benar?","Bertanya sampai paham","Mengira-ngira sendiri","Diam saja","Meniru pekerja lain tanpa tanya","Sapaan, laporan, dan komunikasi menjaga keselamatan dan mutu.",""),
],
"b1s2": [
("Level Career Up System yang berjumlah 4 adalah?","Putih, biru, perak, emas","Merah, biru, hijau, kuning","Bronze, perak, emas, platinum","Level 1 sampai 10","Level 2 (biru) ± 645 hari kerja.",""),
("Level 2 (biru) memerlukan pengalaman sekitar?","645 hari kerja (±3 tahun)","30 hari","10 tahun","1 tahun penuh","Pengalaman dan keahlian dinilai adil.",""),
],
"b1s3": [
("Urutan apel pagi yang benar?","Senam radio → pengumuman keselamatan → diskusi KY tiap pekerjaan → konfirmasi keselamatan → salam penutup","Salam penutup → senam","Kerja dulu lalu apel","Hanya pengumuman","Apel umum lalu tiap jenis pekerjaan apel sendiri.",""),
("Apa tujuan diskusi KY di apel pagi?","Memprediksi bahaya dan membagi pekerjaan","Menghitung upah","Memilih mandor","Mengumpulkan iuran","Konfirmasi kondisi tubuh dan APD juga.",""),
],
"b2s1": [
("Seorang pekerja bekerja 8 jam. Istirahat minimal?","1 jam","45 menit","15 menit","Tidak perlu","Lebih dari 6 jam: 45 menit; lebih dari 8 jam: 1 jam.",""),
("Batas lembur yang berlaku untuk konstruksi sejak April 2024?","45 jam per bulan, 360 jam per tahun","100 jam per bulan","Tanpa batas","10 jam per tahun","Upah lembur ada tambahan 25%, 35%, dst.",""),
("Cuti berbayar 10 hari diberikan setelah?","6 bulan bekerja dengan kehadiran ≥ 80%","1 hari","3 tahun","1 bulan","Maksimal 20 hari per tahun.",""),
("Perusahaan hendak memutus kerja. Ketentuan?","Diberitahukan 30 hari sebelumnya atau bayar upah pengganti","Boleh mendadak tanpa bayar","Cukup 1 hari","Tak perlu pemberitahuan","Ketentuan UU Ketenagakerjaan.",""),
],
"b2s2": [
("Aturan pada UU Standar Bangunan yang menetapkan rasio luas lantai dan batas tinggi termasuk?","Peraturan kelompok","Peraturan individu","Peraturan lembur","Peraturan limbah","Individu: ketahanan gempa, pencegahan kebakaran, ventilasi.",""),
("Yang BUKAN tujuan UU Industri Konstruksi?","Menaikkan upah semua pekerja asing","Meningkatkan kualifikasi pelaku usaha","Melindungi pemesan","Pelaksanaan konstruksi yang sesuai","5 tujuan berfokus pada industri sehat.",""),
],
"b2s3": [
("Siapa yang wajib membuat manifest limbah?","Kontraktor utama","Pekerja baru","Pemesan","Pemerintah daerah","Pekerja menangani limbah sesuai manifest.",""),
("Menurut UU Daur Ulang Konstruksi, limbah dikelola bagaimana?","Dipilah menurut bahan dan disimpan di tempat yang ditentukan","Dicampur","Dibuang ke sungai","Dibakar di lokasi","Agar bisa didaur ulang dan dipakai ulang.",""),
("Air limbah dari lokasi yang dibuang ke selokan atau sungai harus?","Memenuhi standar prefektur","Dibuang bebas","Dicampur lumpur","Tak dibatasi","UU Pencegahan Polusi Air.",""),
],
"b2s4": [
("Benda tinggi berapa meter yang wajib dipasang lampu penghalang menurut UU Penerbangan?","≥ 60 m","≥ 6 m","≥ 600 m","≥ 1 m","Drone ≥ 100 g wajib didaftarkan.",""),
("Drone dengan berat berapa yang wajib didaftarkan?","≥ 100 g","≥ 10 kg","≥ 1 kg","Semua drone di atas 5 kg","Bagian UU Penerbangan.",""),
("UU yang melarang air limbah berlogam berat di atas nilai standar?","UU Drainase","UU Air Bersih","UU Gas","UU Parkir","Dilarang dibuang.",""),
],
"b3s1": [
("Dua tujuan bendungan?","Pengendalian banjir dan pemanfaatan air","Hanya pariwisata","Pelabuhan","Penerbangan","Termasuk pekerjaan teknik sipil.",""),
("Terowongan yang dibuat dengan metode NATM disebut?","Terowongan gunung","Terowongan perisai","Terowongan terbuka","Terowongan propulsi","Ada 4 jenis: gunung, terbuka, perisai, propulsi.",""),
("Jembatan penyeberangan perairan dibangun dalam dua tahap?","Konstruksi bawah (fondasi) dan atas (badan jembatan)","Rangka dan cat","Hanya pondasi","Dari ujung ke ujung","Termasuk pekerjaan sipil.",""),
],
"b3s5": [
("Tiga jenis kualifikasi menurut UU K3?","Izin nasional, pelatihan keterampilan, pendidikan khusus","Izin daerah, magang, ujian lisan","SIM, KTP, paspor","Ijazah, sertifikat, surat","Pelatihan dilakukan organisasi terdaftar di dinas tenaga kerja prefektur.",""),
("Pekerjaan yang diatur UU memerlukan siapa di lapangan?","Kepala operasi","Pemesan","Mandor luar","Sopir","Mengawasi pekerja.",""),
],
"b4s1": [
("Ungkapan yang sebaiknya tidak dipakai untuk atasan?","Gokuro-sama","Otsukare-sama desu","Shitsurei shimasu","Goanzen ni","Tanggapi dengan terima kasih bila dikatakan kepada Anda.",""),
("Ucapan saat pulang lebih dulu dari tempat kerja?","Osaki ni shitsurei shimasu","Gokuro-sama","Abunai","Goanzen ni","Shitsurei shimasu: permisi saat masuk ruangan/menyela.",""),
("Ucapan di akhir apel pagi untuk mengharapkan keselamatan?","Goanzen ni","Abunai","Otsukare-sama","Osaki ni","Abunai = bahaya! seruan darurat.",""),
],
"b4s2": [
("Garis acuan horizontal/vertikal yang menjadi dasar membangun?","Tinta referensi","Garis pusat","Yarikata","Pot tinta","Garis pusat: melewati pusat dinding atau tiang.",""),
("Pagar sementara agar garis dan tinggi acuan terlihat?","Yarikata","Garis pusat","Rebar","Perancah","Istilah penandaan.",""),
],
"b4s3": [
("Dalam 5S, 'Seiton' berarti?","Rapi: letakkan di tempat yang ditentukan","Ringkas","Resik","Rajin","Seiri = ringkas.",""),
("Aturan pos pekerja?","Merokok hanya di tempat yang ditentukan","Merokok di mana saja","Helm di lantai","Sampah dibuang bebas","Barang pribadi di loker.",""),
("Mana yang BUKAN 5S?","Seibi","Seiri","Seisou","Shitsuke","Seiketsu = rawat.",""),
],
"b6s1": [
("Konstruksi disebut 受注一品生産. Maknanya?","Tiap proyek dibuat khusus sesuai pesanan","Produk massal","Barang stok","Tanpa pesanan","Kondisi tiap pekerjaan berbeda.",""),
("Singkatan QCDSE tidak mencakup?","Cost reduction of workers","Quality","Delivery","Environment","Q, C, D, S, E.",""),
("5M terdiri dari?","Manusia, material, metode, mesin, uang","Manusia, makanan, mesin, mobil, mutu","Metode saja","Mandor, mesin, materi","Survei pendahuluan dilakukan sebelum mulai.",""),
("Pekerjaan 墨出し dikerjakan?","Paling awal dan menentukan ketepatan","Paling akhir","Setelah pengecatan","Tidak perlu","Alat: pot tinta atau laser.",""),
],
"b7s1": [
("Penyebab terbanyak korban jiwa konstruksi?","Jatuh/terguling","Kebakaran","Keracunan","Tersambar petir","Korban 2021: 288 orang.",""),
("Penolong tanpa respirator udara masuk manhole bisa?","Menjadi korban juga","Aman","Pingsan sengaja","Lebih cepat menolong","Waspada kekurangan oksigen dan hidrogen sulfida.",""),
("Pada kerja parit dengan backhoe diperlukan?","Pemandu khusus","Sarung tangan","Radio","Lampu merah","Hati-hati saat backhoe dimuat atau diturunkan.",""),
("Sebelum bekerja pada peralatan listrik?","Pastikan listrik padam dan periksa dengan alat uji","Langsung kerja","Pakai sarung tangan biasa","Basahi tangan","Pakai sarung tangan karet listrik dan sepatu bot karet.",""),
],
"b7s2": [
("Full harness wajib pada tinggi kerja di atas?","6,75 m","1 m","20 m","2 m","Di konstruksi dianjurkan di atas 5 m.",""),
("Pendidikan pendatang baru berlangsung kira-kira?","30 menit","3 menit","3 jam","3 hari","Hampir separuh korban jiwa terjadi di minggu pertama.",""),
("Dekat mata pisau berputar (gergaji bundar, bor)?","Jangan memakai sarung tangan kerja","Pakai sarung tangan tebal","Pakai selalu","Tidak ada aturan","Bisa tersangkut.",""),
("Sengatan panas diwaspadai pada suhu?","> 30℃ dan > 35℃ (hari sangat panas)","> 10℃","> 15℃","Hanya > 50℃","Istirahat, minum air dan garam.",""),
("Urutan siklus pelaksanaan aman harian dimulai dengan?","Apel pagi keselamatan","Patroli","Inspeksi akhir","Bersih-bersih","Diakhiri konfirmasi keselamatan akhir pekerjaan.",""),
],
}
LIFE = {
"b5s2": [
("Alat uji pulsa optik untuk mengukur kabel serat optik?","OTDR","Switching hub","Router","Jacket remover","Alat ukur lain: pengukur daya optik, penguji LAN.",""),
("Alat untuk menyambung serat optik?","Alat penyambung fusi","Kunci pas","Palu","Bor","Juga jacket remover, pemotong serat, selongsong pelindung.",""),
],
"b6s4": [
("Mengapa pipa besi cor ulet jenis GX dipakai untuk suplai air di Jepang?","Tahan gempa, sambungan bisa memuai/menyusut/menekuk dan tidak lepas","Murah","Ringan sekali","Tahan karat tanpa lapisan","Jepang sering gempa.",""),
("Sudut tekuk dua pipa saat menyambung GX paling besar?","2°","20°","45°","90°","Posisi cincin karet dicek dengan pengukur khusus di 8 titik.",""),
("Tanda pabrikan pipa saat digantung menghadap?","Atas","Bawah","Samping","Tak penting","Bersihkan soket dan 30 cm ujung spigot.",""),
],
}
def make(slug):
    d='data/ssw/'+slug+'/'; i=json.load(open(d+'index.json')); pg={}
    for b in i['bab']:
        for sb in json.load(open(d+b['file']))['bab']['subs']:
            pg[sb['id']]=sb['pages'][0]
    D={}
    src=dict(C)
    if slug=='construction-lifeline': src.update(LIFE)
    for k,v in src.items():
        if k in pg: D[k]=[t[:-1]+(pg[k],) for t in v]
    return D
