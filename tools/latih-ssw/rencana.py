"""Rencana 20 hari tiap bidang -> docs/prompt/agen-3..5.md. Judul bab/sub diambil dari data/ssw, jadi rujukannya pasti ada.
Baris: judul | rujukan (bab.sub, dipisah koma; "5" = satu bab) | kegiatan.   python3 tools/latih-ssw/rencana.py"""
import json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
R = {}
def bidang(slug, nama, pelatih, puncak, teks, catatan=""):
    R[slug] = (nama, pelatih, puncak, [l.split("|") for l in teks.strip().split("\n")], catatan)
TIPIS = "Materi bidang ini tipis. Hari pengulangan melatih fakta yang sama dengan cara lain. JANGAN menambah fakta, angka, atau aturan yang tidak ada di berkas sumber."

# ---------------- Agen 3 ----------------
bidang("construction", "Konstruksi", "佐藤[さとう]さん (職長)", "3D ekskavator / bulldozer", """
Perkenalan tim dan apel pagi|1.1,1.3|Dikenalkan mandor dan tim; ucapkan salam; urut susunan apel pagi (朝礼).
Aturan kerja dan jenjang karier|1.2,2.1|Aturan jam kerja dan hak pekerja; kartu Career Up; kuis situasi lembur dan cuti.
Salam darurat dan istilah lapangan|4.1,4.2|Latih teriakan peringatan; cocokkan perintah mandor dengan tindakan.
Alat umum (1): perkakas tangan|5.2|Kenali perkakas; mandor minta alat, ambil yang benar.
APD dan bahaya fatal|7.1|Pakai APD satu per satu dengan urutan benar; tebak bahaya dari gambar lokasi.
Kegiatan keselamatan: KY dan tunjuk-sebut|7.2|Latihan KY: temukan 3 bahaya; ucapkan 指差呼称.
Kerja ringan: rapikan lokasi dan pilah limbah|2.3,6.1|3D angkat dan pindah kayu; pilah sisa bahan ke wadah yang benar.
Jenis pekerjaan dan izin kerja|3.1,3.5|Kenali jenis pekerjaan; cocokkan pekerjaan dengan kualifikasi yang dibutuhkan.
Alat ukur|5.1,5.2|Ukur panjang dan kedataran; baca angka dalam bahasa Jepang.
Alat dan material khusus per pekerjaan|5.1|Cocokkan material dengan pekerjaannya; siapkan alat sesuai perintah.
Pekerjaan tanah|3.2,6.2|Urutan gali dan urug; 3D menggali dengan sekop.
Tiang pancang dan pondasi|6.2|Urutan kerja; isyarat dan jarak aman dari mesin.
Perancah (足場)|3.2,6.3|Pasang bagian perancah berurutan; periksa tali pengaman.
Tulangan, bekisting, beton|3.2,3.3|Urut pekerjaan rangka; 3D ikat tulangan.
Rangka baja sampai atap|3.3|Perintah mengangkat dan menahan; jaga jarak dari beban gantung.
Finishing dan instalasi|3.4|Pilih alat cat, lantai, pipa, listrik sesuai pekerjaan.
Hukum bangunan dan utilitas|2.2,2.4|Kuis situasi: apa yang boleh, apa yang harus dilaporkan.
Pembongkaran dan hidup bersama|6.3,4.3|Urutan bongkar aman; etika di kamp dan lingkungan sekitar.
Ulangan lapangan|7,5|Simulasi satu hari penuh: apel, KY, ambil alat, kerja, lapor.
Puncak: ekskavator / bulldozer|5.2,7.2|3D: periksa sebelum jalan, isyarat pemandu, gali dan muat. Sebutkan bahwa di Jepang butuh kursus/lisensi.
""")
bidang("food-manufacturing", "Manufaktur Makanan", "田中[たなか]さん (ライン長)", "3D lini packing penuh", """
Perkenalan pabrik dan industri makanan|1.1|Tur pabrik: kenali ruang dan tugas; salam masuk shift.
Kebersihan diri sebelum masuk lini|2.4|Urutan pakai seragam, topi, masker, cuci tangan, disinfeksi.
Bahaya fisik dan kimia|2.1|Temukan benda asing di meja kerja; lapor dengan kalimat benar.
Bakteri, virus, jamur, parasit|2.2|Cocokkan penyebab dengan pencegahannya.
5S dan zona kerja|2.3|Pisahkan zona; kembalikan alat ke tempatnya.
Rambu keselamatan|3.8|Tebak arti rambu; tempel di lokasi yang tepat.
APD dan pakaian kerja|3.2|Pilih APD sesuai pekerjaan.
SOP: bahan baku masuk|2.5|Terima dan periksa bahan: label, tanggal, suhu, kondisi.
SOP: kerja di lini|3.3,2.5|Urutan SOP; berhenti dan lapor bila menyimpang.
HACCP: dasar|2.6|Kenali titik kendali; susun alur proses.
HACCP: catat pemantauan|2.6|Isi lembar catatan suhu dan waktu; apa yang dilakukan bila di luar batas.
Mesin: pakai dengan benar|3.4|Urutan nyalakan, matikan, bersihkan mesin.
Mesin: macet dan darurat|3.4,3.5|Tombol darurat, matikan dulu, lapor.
Bahan kimia pembersih|3.5|Pilih dan simpan bahan kimia dengan aman.
Kecelakaan khas pabrik makanan|3.1|Tebak risiko: terpeleset, terjepit, tersayat, panas.
Latihan peka bahaya (KY)|3.6|KY empat langkah pada gambar lini.
Studi kasus dan pencegahan|3.7|Pilih tindakan pencegahan untuk tiap kasus.
Pemeriksaan produk|2.5,2.1|Sortir produk cacat dan benda asing.
Packing dan label|2.5,2.6|3D: isi, timbang, segel, tempel label.
Puncak: satu shift penuh|2,3|3D lini: masuk, higiene, periksa, produksi, packing, bersihkan, lapor.
""")
bidang("aviation-gh", "Penerbangan (Ground Handling)", "高橋[たかはし]さん (グランドスタッフ主任)", "3D penanganan pesawat dari datang sampai berangkat", """
Apa itu ground handling|1.1|Tur apron; urut alur kerja dari pesawat datang sampai pergi.
Informasi penerbangan dan muatan|1.2|Baca lembar info penerbangan; cocokkan muatan.
Seragam, APD, cuaca|8.5|Pakai seragam dan APD; pilih tindakan saat cuaca buruk.
Prioritas pesawat dan isyarat watchman|8.2|Beri jalan pada pesawat; baca isyarat.
Zona bahaya mesin|8.3|Tandai area blast dan intake; jangan masuk.
Mengemudi dan memandu kendaraan|8.6,8.9|Ikuti marka jalur; pandu mundur dengan isyarat.
Hiyari-Hatto dan tunjuk-panggil|8.8|Lapor nyaris celaka; ucapkan 指差呼称.
Alat pengangkut (GSE)|2.1|Kenali tiap kendaraan dan fungsinya.
Memuat dan menurunkan ULD|2.2|3D: urutan naikkan kontainer dan kunci.
Muatan bulk|2.3|Susun bagasi sesuai berat dan label rapuh.
Bagasi sambungan|2.4|Pisahkan bagasi transfer.
Sortir bagasi|4.1|Sortir menurut tag tujuan.
Sortir kargo dan barang berbahaya|4.2,8.4|Kenali label bahaya; pisahkan.
Air minum dan toilet pesawat|3.1,3.2|Urutan servis; jangan tertukar alat air dan toilet.
Pendingin kabin dan GPU|3.3,3.4|Sambung dan lepas berurutan.
Pembersihan dan perlengkapan kabin|5.1,5.2|Bersihkan baris kursi; isi perlengkapan.
Pengisian bahan bakar|6.1|Periksa keselamatan dan urutan pengisian.
Layanan penumpang dan kode bandara|7.1,7.2,7.3|Layani check-in dan penumpang khusus; tebak kode.
Kualitas dan keseimbangan muatan|8.4,8.7|Atur posisi muatan; pilih cara kerja yang benar.
Puncak: tangani satu pesawat|1.1,2,3|3D dengan pesawat: pandu, turunkan, servis, muat, lepas pengganjal, lambaikan.
""")
bidang("agriculture", "Pertanian", "鈴木[すずき]さん (農家)", "3D panen dan kirim", """
Kenalan dengan pertanian Jepang|1.1|Tur lahan; organ tanaman.
Perkakas dan tangga|2.4|Kenali perkakas; cara pakai tangga aman.
Mesin pertanian aman|2.1|Periksa sebelum jalan; matikan mesin sebelum membersihkan.
Tanam benih dan pembibitan|1.2|3D tanam benih; pindah bibit.
Menyiram|1.3|Atur waktu dan jumlah air.
Tanah dan pH|1.4,1.5|Kenali tekstur; baca pH.
Pupuk|1.6|Pilih pupuk dan waktu pemupukan.
Bedengan, pangkas, ikat|1.7|Buat bedengan; pangkas tunas.
Hama, gulma, mulsa|1.8|Temukan hama; cabut gulma.
Pestisida, listrik, bahan bakar|2.2,2.3|Pakai APD semprot; simpan bahan bakar.
Padi: benih|3.1|Seleksi benih dan semai.
Padi: sawah dan panen|3.2,3.3|Urut dari olah sawah sampai kirim.
Sayuran ladang: tanaman dan lingkungan|4.1,4.2|Cocokkan tanaman dengan suhu, cahaya, air.
Sayuran ladang: tanam benih|4.3|3D tanam di bedengan.
Rumah kaca|5.1,5.2,5.3|Kenali jenis fasilitas dan perlengkapan.
Lingkungan rumah kaca dan hidroponik|5.4,5.5|Atur suhu dan ventilasi.
Buah: bibit, sambung, pangkas|6.1,6.2,6.3|Latihan sambung dan pangkas.
Buah: penyerbukan sampai kantong|6.4,6.6|Jarangkan buah, pasang kantong.
Istilah kerja dan alat kebun buah|7.1,7.2,6.7|Perintah lisan cepat: dengar lalu lakukan.
Puncak: panen, sortir, kirim|6.5,3.3,7.3|3D panen dengan mesin, sortir, kemas, kirim.
""")

# ---------------- Agen 4 ----------------
bidang("building-cleaning", "Kebersihan Gedung", "山本[やまもと]さん (清掃リーダー)", "ujian praktik: lantai, kaca, kamar", """
Hari pertama bekerja|1.1,1.4|Cerita Mai; urutan mulai, istirahat, selesai kerja.
Salam, tata krama, aturan|1.5,1.8,1.9|Salam ke penghuni gedung; pilih sikap yang benar.
Prinsip dan jenis pembersihan|1.6,1.7|Bedakan harian dan berkala.
Alat bawaan dan keamanan|2.1,2.2|Siapkan troli; pasang rambu lantai basah.
Debu, sapu, pengki, lap debu|2.3,2.4,2.5|Bersihkan debu dengan arah yang benar.
Pel (mop)|2.6|Gerakan pel; peras dan bilas.
Penyedot debu|2.7,2.8|Dua jenis vacuum; cek kabel.
Lap pembersih horizontal dan vertikal|2.9,2.10|Urutan lap meja, dinding, pegangan.
Toilet: tempat sampah dan wastafel|2.11,2.12,2.13|3D bersihkan wastafel.
Toilet: urinoir, kloset, lantai|2.14,2.15,2.16|Urutan dari bersih ke kotor; kode warna lap.
Limbah dan kontrol kebersihan|2.17,2.18,2.19|Pilah limbah.
Bahan lantai dan jenis kotoran|3.1,3.2|Cocokkan lantai dengan perlakuan.
Deterjen dan pencegahan|3.3,3.4|Pilih pH deterjen; takar.
Polisher: persiapan dan kendali|3.5,3.6|3D tegakkan dan kendalikan polisher.
Polisher: bersihkan dan rapikan|3.7,3.8|Urut cuci lantai sampai simpan alat.
Kaca|3.9,3.10,3.11|3D squeegee.
Kamar tamu: alur|4.1|Urutan pembersihan kamar.
Bed making|4.2|3D pasang seprai dan sarung bantal.
Kamar mandi, cek akhir, keselamatan|4.3,4.4|Periksa kamar, temukan yang terlewat.
Puncak: ujian praktik|3.7,3.10,4.2|Tiga tugas berwaktu dengan nilai.
""")
bidang("kaigo", "Perawatan Lansia (Kaigo)", "中村[なかむら]さん (介護福祉士)", "satu shift merawat satu penghuni", """
Perkenalan panti dan martabat|1.1|Kenalan dengan penghuni; pilih sikap yang menghormati.
Peran dan etika staf|1.2|Kuis situasi rahasia pribadi.
Keselamatan dan risiko|1.3|Temukan bahaya di kamar.
Tubuh dan pikiran lansia|2.1|Kenali perubahan karena usia.
Memahami yang dirawat|2.2|Cocokkan kondisi dengan cara membantu.
Dasar komunikasi|3.1|Posisi mata, nada bicara.
Bicara dengan penghuni|3.2|Percakapan dengan 2 penghuni.
Komunikasi tim dan laporan|3.3|Serah terima dan catatan.
Berpindah: prinsip|4.1|Cek rem dan sandaran kaki kursi roda.
Berpindah: kasur ke kursi roda|4.1|Urutan pindah dengan aba-aba.
Makan: posisi|4.2|Atur posisi duduk; cegah tersedak.
Makan: menyuapi|4.2|Suapan kecil, tunggu menelan.
Ekskresi|4.3|Jaga privasi; urutan bantu.
Merapikan diri|4.4|Ganti baju: sisi lemah dipakaikan dulu.
Mandi|4.5|Cek suhu air dan kondisi sebelum mandi.
Kebersihan diri|4.5|Seka badan dan kebersihan mulut sesuai materi.
Pekerjaan rumah tangga|4.6|Rapikan kamar, cuci, ganti seprai.
Kondisi darurat|1.3,3.3|Lapor cepat ke perawat.
Ulangan satu pagi|4.1,4.2,4.4|Bangunkan, ganti baju, pindah, sarapan.
Puncak: satu shift penuh|1,3,4|Rawat satu penghuni dari pagi sampai catatan serah terima.
""")
bidang("food-service", "Restoran", "小林[こばやし]さん (店長)", "satu malam sibuk: dapur dan pelayanan", """
Kebersihan pribadi dan cuci tangan|1.5|Urutan cuci tangan; cek seragam.
Keracunan makanan: 3 prinsip|1.1|Pilih tindakan sesuai prinsip.
Bakteri dan virus|1.2|Cocokkan dengan sumbernya.
Terima barang dan suhu simpan|1.3|Periksa kiriman; simpan di suhu benar.
Bersihkan alat, 5S, sampah|1.4,1.6|Urut disinfeksi talenan.
HACCP dan catatan|1.7,1.8|Isi catatan kebersihan.
Alat dapur|2.5|Ambil alat sesuai perintah.
Keselamatan dapur dan api|2.6,2.7|Padamkan api kecil dengan cara benar.
Daging dan potongannya|2.1|Kenali potongan.
Ikan, sayur, buah musiman|2.2|Cocokkan dengan musim.
Potong sayur|2.3|3D potong sesuai bentuk yang diminta.
Memasak dengan dan tanpa panas|2.4|Masak satu menu.
Omotenashi dan salam|3.1,3.2|Sambut tamu; ojigi.
Etiket makan|3.3|Tata meja.
Antar pesanan dan tamu khusus|3.4|Bawa nampan; bantu tamu.
Bahasa layanan dan rekomendasi|3.5|Terima pesanan dengan keigo.
Alergi, alkohol, nutrisi|3.6|Cek alergi sebelum menyajikan.
Buka, tutup, kasir|3.7|Urutan buka dan tutup toko.
Keluhan dan keadaan darurat|3.8,3.9|Tangani benda asing, gempa, tamu sakit.
Puncak: malam sibuk|2,3|3D: masak, antar, bayar, keluhan, tutup.
""")
bidang("accommodation", "Akomodasi (Hotel)", "伊藤[いとう]さん (フロント主任)", "satu hari penuh tamu dari reservasi sampai check-out", """
Salam dan sikap dasar|3.1,3.2|Latih tiga jenis ojigi.
Tutur kata dan keigo|3.3|Ubah kalimat biasa jadi keigo.
Telepon|3.5|Angkat telepon hotel.
Manajemen reservasi|1.1|Catat reservasi dengan benar.
Check-in|1.2|Urutan check-in dan paspor.
Melayani tamu di hotel|1.3|Penuhi permintaan tamu.
Check-out dan pembayaran|1.4|Hitung tagihan.
Contoh pelayanan konkret|3.4|Antar tamu ke kamar.
Komplain|3.5|Dengar, minta maaf, tindak.
Perencanaan dan istilah|2.1|Susun paket menginap.
Situs web dan SNS|2.2|Pilih unggahan yang pantas.
Restoran: gerak dan penampilan|4.1|Bawa nampan.
Penyajian dan tata cara makan|4.2|Tata meja sarapan.
Alergi, kebersihan, buka tutup|4.3|Cek alergi tamu.
Istilah restoran|4.4|Perintah cepat dari dapur.
Memahami risiko|5.1|Temukan bahaya di lobi.
Keselamatan tamu|5.2|Latihan evakuasi.
Kebersihan dan lingkungan|5.3|Periksa fasilitas.
Ulangan front desk|1,3|Tiga tamu berurutan.
Puncak: satu hari penuh|1,4,5|Reservasi, check-in, sarapan, darurat kecil, check-out.
""")
bidang("livestock", "Peternakan", "渡辺[わたなべ]さん (牧場主)", "ujian praktik pengamatan dan satu hari kandang", """
Kenalan dengan peternakan sapi perah|1.1|Tur kandang.
Sapi pedaging|1.2|Kenali ciri usaha.
Babi|1.3|Kenali ciri usaha.
Ayam|1.4|Petelur vs pedaging.
Kuda dan lebah|1.5|Kenali ciri usaha.
Sanitasi dan keselamatan lahan|3.1|Disinfeksi sepatu; ganti baju.
Sapi perah: ternak dan pakan|2.1|Beri pakan yang tepat.
Sapi perah: kerja harian|3.2|3D pemerahan berurutan.
Sapi pedaging: pakan|2.2|Takar pakan.
Sapi pedaging: kerja harian|3.3|Amati kondisi.
Babi: pakan|2.3|Takar pakan.
Babi: kerja harian|3.4|Bersihkan kandang.
Ayam petelur|2.4|Kumpulkan telur.
Ayam pedaging|2.5|Atur suhu dan pakan.
Ayam: kerja harian|3.5|Cek ayam sakit.
Kuda dan lebah: pakan|2.6|Rawat sesuai materi.
Kuda dan lebah: kerja|3.6|Urutan kerja.
Poin pengamatan ujian praktik|3.7|Latihan mengamati ternak.
Ulangan kandang|3|Satu pagi di tiga kandang.
Puncak: ujian dan satu hari penuh|3.7,2|Pengamatan berwaktu, pakan, lapor.
""")
bidang("fishery", "Perikanan", "加藤[かとう]さん (漁労長)", "satu trip melaut", """
Perikanan Jepang dan jenis ikan|1.1|Tur pelabuhan; kenali ikan.
Kapal dan awak|1.2|Kenali bagian kapal dan jabatan.
Pakaian dan alat pelindung|2.1|Pakai jaket pelampung.
Sikap di kapal dan rambu|2.2|Baca rambu.
Cegah jatuh ke laut|2.3|Latihan orang jatuh.
Kompas, peta laut, arus|1.3|Baca arah.
Istilah dan bahan jaring|1.4|Cocokkan istilah.
Tali dan simpul|1.5|3D ikat simpul.
Kail, mesin, alat ukur|1.6|Kenali alat.
Pukat cincin|3.1,3.2,3.3|Urutan operasi.
Jaring insang|4.1,4.2|Rakit pelampung dan pemberat.
Pukat hela dasar|5.1,5.2|Kenali bagian jaring.
Jaring tetap|6.1,6.2,6.3|Angkat jaring.
Bubu|7.1,7.2,7.3|Pasang umpan dan bubu.
Jaring batang|8.1,8.2|Urutan operasi.
Joran cakalang|9.1,9.2|3D memancing cakalang.
Pancing cumi|10.1,10.2|Tangkap dan kemas.
Longline tuna|11.1,11.2,11.3|Tarik tali dan tangani ikan.
Longline dasar|12.1,12.2|Urutan operasi.
Puncak: satu trip|2,11.3,6.3|Berangkat, operasi, simpan ikan, bongkar.
""")
bidang("forestry", "Kehutanan", "吉田[よしだ]さん (林業指導員)", "ujian praktik 3 tugas chainsaw", """
Gambaran ujian dan syarat|1.1|Dikenalkan pekerjaan dan ujian.
Format dan kriteria lulus|1.2|Kuis syarat.
APD yang dibawa|3.1|Pakai APD satu per satu.
Periksa kelayakan APD|3.1|Temukan APD yang rusak.
Hal yang mendiskualifikasi|3.2|Tebak pelanggaran.
Aturan umum keselamatan ujian|2.2|Urut aturan.
Bibit dan penanaman|4.1|3D tanam bibit.
Perawatan tanaman muda|4.1|Potong liana.
Persiapan lahan|4.1|Pilih metode sesuai materi.
Sebelum menebang|5.1|Cek arah rebah dan angin.
Tempat berlindung|5.1|Tentukan jalur mundur.
Pangkas cabang|5.1|Posisi tumpuan.
Potong batang|5.1|Urutan aman.
K3, 4S, kelelahan panas|5.2|Tindakan pertolongan.
Tugas 1: rakit chainsaw|2.1|3D rakit berwaktu.
Tugas 2: pemanasan mesin|2.1|Urutan start.
Tugas 3 ujian praktik|2.1|Latihan sesuai rincian materi.
Ulangan tulis|4,5|Tryout singkat.
Simulasi tiga tugas|2.1,2.2|Berwaktu.
Puncak: ujian penuh|2,3,5|APD, tiga tugas, tanya jawab.
""", TIPIS)
bidang("wood-industry", "Industri Kayu", "松本[まつもと]さん (工場長)", "lini dari log sampai precut", """
Hutan dan industri kayu Jepang|1.1|Tur pabrik.
Sifat kayu|1.2|Raba dan bedakan arah serat.
Keselamatan kerja|1.3|APD dan jarak dari gergaji.
Papan gergajian|2.1|Kenali produk.
Kayu laminasi|2.2|Kenali produk.
Kayu lapis dan LVL|2.3,2.4|Bedakan keduanya.
Veneer hias dan lantai|2.5,2.6|Pilih mutu.
Chip dan precut|2.7,2.8|Cocokkan kegunaan.
Proses penggergajian|3.1|Urutan proses.
Mesin penggergajian|4.1|3D dorong kayu dengan aman.
Proses laminasi|3.2|Urutan.
Mesin laminasi|4.2|Kenali mesin.
Proses kayu lapis dan LVL|3.3|Urutan.
Proses veneer|3.4|Urutan.
Mesin lapis, LVL, veneer|4.3|Kenali mesin.
Lantai kayu: proses dan mesin|3.5,4.4|Urutan.
Chip: proses dan mesin|3.6,4.5|Urutan.
Precut: proses dan mesin|3.7,4.6|Baca gambar potong.
Ulangan keselamatan dan proses|1.3,3|KY di lini.
Puncak: satu pesanan precut|3.7,4.6|3D dari bahan sampai kirim.
""")

# ---------------- Agen 5 ----------------
bidang("auto-maintenance", "Perawatan Mobil", "清水[しみず]さん (整備士)", "inspeksi penuh satu mobil", """
Nama bagian: dalam mobil|1.1|Ketuk bagian yang disebut.
Nama bagian: luar mobil|1.2,1.3,1.4|Keliling mobil.
Ruang mesin|1.5|Buka kap, kenali isi.
Kaki-kaki dan kolong|1.6,1.7|Angkat mobil.
Jenis kendaraan dan istilah bengkel|1.8,1.9|Terima mobil pelanggan.
Perkakas dasar|2.1|Ambil alat yang diminta.
Alat ukur|2.2|Baca hasil ukur.
Alat periksa mesin, ban, aki|2.3|Cek aki dan tekanan ban.
Pelumas dan pengangkat|2.4|Pasang dongkrak di titik benar.
Alat uji dan mesin bengkel|2.5|Kenali fungsi.
Kata kerja keselamatan dan kebersihan|3.1|Dengar perintah lalu lakukan.
Kata kerja ruang mesin|3.2|Ganti oli berurutan.
Kata kerja kaki-kaki dan kolong|3.3,3.4|3D ganti ban.
Kata kerja lain|3.5|Perintah cepat.
Sekitar mesin dan bahan bakar|4.1,4.2|Cocokkan komponen dan fungsi.
Hisap, buang, pelumas, pendingin|4.3,4.4|Telusuri aliran.
Penerus tenaga, suspensi|4.5|Kenali komponen.
Kemudi dan rem|4.6|Periksa rem.
Listrik, bodi, limbah|4.7,4.8|Buang limbah dengan benar.
Puncak: inspeksi penuh|1,2,3|3D: terima, periksa, ganti, serahkan.
""")
bidang("auto-transport", "Transportasi (Truk dan Bus)", "井上[いのうえ]さん (運行管理者)", "satu rute pengiriman", """
Peran truk dan izin|1.1|Dikenalkan depo.
Dampak kecelakaan|1.2|Studi kasus.
Sikap kerja dan 4S kendaraan|1.3|Bersihkan truk.
Dasar mengemudi aman|1.4|Jaga jarak.
Etika, eco-drive, rute|1.5|Pilih rute.
Alur kerja dan kewajiban|2.1|Urutan satu hari.
Inspeksi harian dan 点呼|2.2|3D keliling periksa; apel.
Kecelakaan, rusak, terlambat|2.3|Lapor lewat telepon.
Darurat dan cuaca ekstrem|2.4|Pilih perlengkapan.
Ukuran dan titik buta|2.5|Temukan titik buta.
Jenis muatan|3.1|Kenali kemasan.
Palet|3.2|3D susun palet.
Pengikatan|3.3|Pasang tali.
Beban tak seimbang|3.4|Atur posisi muatan.
Forklift dan cegah kecelakaan|3.5|Aturan dekat forklift.
Latihan KYT|4.1,4.2|Temukan bahaya.
Rambu dan lampu lalu lintas|5.1,5.3|Kuis rambu.
Bus: kewajiban dan darurat|5.2,5.4,5.5,5.6|Simulasi perlintasan dan malam.
Bus: pelayanan penumpang|5.7|Layani penumpang.
Puncak: satu rute penuh|2,3,4|Periksa, muat, kirim, lapor.
""")
bidang("jaim-machine-metal", "Manufaktur Mesin dan Logam", "木村[きむら]さん (班長)", "buat satu komponen dari gambar sampai lulus inspeksi", """
Pabrik, ujian, salam|1.1,2.3|Tur pabrik.
Ho-Ren-So dan 5S|2.4,2.5,2.6|Latihan lapor.
Prinsip K3 dan edukasi awal|2.1,2.2,2.7,2.8,2.9|Kuis kewajiban.
APD dan rambu|2.11,2.16,2.17,2.18,2.19|Tebak rambu.
KY, Heinrich, asesmen risiko|2.10,2.12,2.13|KY di mesin.
Keselamatan per jenis kerja|2.15,2.20|Pilih tindakan.
Mutu dan standar kerja|3.1,3.2,3.3|Ikuti lembar standar.
QC, ISO, JIS, SI|3.4,3.5,3.6,3.7,3.8|Baca bagan.
Pengetahuan umum dan listrik|4.1,4.3,4.6|Kuis.
Jangka sorong|6.1,6.2|3D baca jangka sorong.
Mikrometer dan dial|6.3,6.4,6.5,6.7|3D baca mikrometer.
Gambar teknik: dasar|7.1,7.2,7.3,7.6|Baca proyeksi.
Gambar teknik: dimensi dan toleransi|7.9,7.12,7.16|Cek ukuran.
Sifat logam|9.1,9.2,9.3|Cocokkan logam.
Pemesinan dan gerinda|9.4,9.5|Urutan kerja.
Las, cor, plastik, cat|9.6,10.6,10.7|Kenali proses.
Operasi mesin dan abnormal|8.2,8.3,8.6|Inspeksi harian, berhenti darurat.
Inspeksi mutu|5.1,5.2,5.3,5.10|Sortir cacat, hitung persentase.
Pengujian bahan dan NDT|5.4,5.5,5.9,9.8|Pilih uji yang tepat.
Puncak: satu komponen|7,8,6|3D: baca gambar, proses, ukur, lapor.
""")
bidang("linen-supply", "Linen Supply", "林[はやし]さん (工場主任)", "satu batch dari masuk sampai kirim", """
Pekerjaan dan ujian|1.1,1.2|Tur pabrik laundry.
K3 saat masuk dan sebelum kerja|5.1|Cek keselamatan.
5S dan lapor cedera|5.1|Rapikan area.
Jenis mesin dasar|2.1|Kenali mesin.
Jenis mesin lanjutan|2.1|Kenali mesin tambahan.
Linen hotel|3.1|Sortir linen.
Linen rumah sakit|3.1|Sortir terpisah.
Serat dan sifatnya|3.1|Kuis serat.
Mesin pengumpan seprai|2.1,2.2|3D pasang seprai ke feeder.
Roll ironer|2.2|Atur kecepatan sesuai materi.
Mesin yukata dan gaun|4.1|Masukkan dengan arah benar.
Towel folder|4.1|3D lipat handuk.
Uniform folder dan tunnel|4.1|Gantung di hanger.
Rawat mesin|4.2|Cek harian.
Inspeksi linen cacat|4.1|Temukan noda dan sobek.
Analisis penyebab|4.1|Klasifikasi penyebab.
Ikat dan kemas|4.1|Hitung per pelanggan.
Tugas pengelolaan lini|4.1|Atur urutan kerja.
Ulangan K3 dan mesin|5,2|KY di lini.
Puncak: satu batch penuh|2,3,4|Terima, masukkan, lipat, periksa, kemas, kirim.
""", TIPIS)
bidang("railway-track", "Perawatan Rel", "山口[やまぐち]さん (保線主任)", "satu malam ganti bantalan", """
Pekerjaan 軌道整備|1.1|Tur depo.
Ujian dan syarat|1.1,1.2|Kuis.
APD dan rapat pagi|4.1|Pakai APD.
Penjaga dan sinyal|4.1|Patuhi aba-aba.
Lapor kelainan|4.1|Latihan lapor.
Orang di lintas|4.1|Hentikan kereta sesuai prosedur.
Rel dan bantalan|2.1|Kenali komponen.
Balas dan pengikat|2.1|Rakit potongan lintas.
Jembatan, perlintasan, gauge|2.1|Ukur gauge.
Kelainan lintas|2.2|Cocokkan 高低 dan 通り.
Periksa dan rawat alat ukur|3.1|Cek alat.
Pengukuran lintas|3.1|3D ukur dan catat.
Gali balas|3.1|3D gali.
Isi dan bentuk balas|3.1|Bentuk penampang.
Padatkan (つき固め)|3.1|3D tamping.
Ganti bantalan|3.1|Urutan.
Angkat dan ganti rel|3.1|Ikuti komando, jaga jarak.
Perangkat pengaman|3.1|Pasang dan lepas guard.
Ulangan keselamatan|4,2|KY di lintas.
Puncak: satu malam kerja|3,4|Rapat, ukur, ganti, padatkan, periksa, lapor.
""", TIPIS)
bidang("shipbuilding", "Perkapalan", "森[もり]さん (造船指導員)", "bangun satu blok kecil kapal", """
Galangan, 6 bidang, ujian|1.1,1.2,1.3|Tur galangan.
Kondisi badan dan lapor|2.1|Apel dan laporan.
Crane dan beban gantung|2.1|Menjauh saat crane dekat.
Rambu dan APD|2.1|Pilih APD.
Las: jenis, bahan, posisi|3.1|Kenali jenis las.
Las: aturan pengerjaan|3.1|3D las sambungan.
Las: penilaian|3.2|Periksa hasil las.
Las: pengetahuan tulis|3.3|Kuis.
Cat: persiapan permukaan|4.1|3D amplas dan bersihkan.
Cat: masking dan cat dasar|4.1|3D semprot.
Besi: marking|5.1|3D tandai pelat.
Besi: potong gas dan tack weld|5.1|Urutan aman.
Besi: tekuk dan ukur|5.1|Cek toleransi.
Finishing: kekasaran|6.1|Haluskan permukaan.
Finishing: fit dan chamfer|6.1|Pasang rod.
Pemesinan: bubut|7.1|Urutan bubut.
Pemesinan: alur dan toleransi|7.1|Ukur hasil.
Listrik: komponen|8.1|Kenali komponen panel.
Listrik: pengawatan|8.1|3D pasang kabel.
Puncak: satu blok kapal|3,4,5|Marking, potong, las, periksa, cat.
""", TIPIS + " Semua hari tetap menyentuh 6 bidang kerja resmi.")
bidang("logistics", "Logistik Gudang", "池田[いけだ]さん (倉庫リーダー)", "satu hari pengiriman dengan forklift hanya sebagai pengamat", """
Jenis gudang|1.1|Tur gudang.
Alat dan mesin gudang|1.2|Kenali alat.
Alur masuk dan keluar|1.3|Urut alur.
Picking|1.3|3D ambil barang sesuai daftar.
Penumpukan|1.3|Susun kotak.
Satuan dan care mark|1.4|Tebak simbol.
Simpan dan tata rak|1.5|Taruh di rak benar.
Manajemen lokasi|2.1|Cari dengan kode lokasi.
Sistem gudang|2.1|Pindai barang.
Cek barang|2.2|Temukan selisih.
Pengemasan|2.2|3D kemas.
Hitung waktu dan orang|2.3|Soal hitung.
Alat pengolahan distribusi|2.4|Pilih alat.
Kesehatan dan APD|3.1|Pakai APD.
Tindakan berbahaya|3.2|Temukan pelanggaran.
Tanda darurat dan prosedur|3.3|Evakuasi.
Gudang pendingin|3.4|Persiapan dingin.
Barang berat|3.4|Angkat dengan posisi benar.
Ulangan pesanan besar|1,2|Picking sampai kemas.
Puncak: satu hari pengiriman|1,2,3|Terima, simpan, picking, kemas, muat.
""")
bidang("recycling", "Daur Ulang", "橋本[はしもと]さん (処理場責任者)", "satu shift lini pemilahan", """
Apa itu 中間処理|1.1|Tur fasilitas.
Empat tujuan pengolahan|1.1|Cocokkan 減量, 減容, 安定, 安全.
Dua golongan limbah|1.1|Pilah 一般 dan 産業.
Alur kerja: penerimaan|1.2|Urut alur.
Alur kerja: pemilahan|1.2|3D pilah di ban berjalan.
Cara pengolahan|1.2|Cocokkan cara.
Jalur karier|2.1|Kuis.
Bahasa dan ujian|2.1|Latihan percakapan lapor.
Pendidikan K3|3.1|Aturan dasar.
APD|3.1|Pakai APD.
Benda tajam|3.1|Temukan dan singkirkan.
Terjepit mesin|3.1|Jangan sentuh mesin berjalan.
Debu|3.1|Masker.
Kebakaran|3.1|Temukan sumber api.
Stop dan lock|3.1|3D matikan dan kunci.
Hiyari-Hatto|3.1|Tulis laporan.
Kualifikasi berguna|3.2|Kenali pelatihan.
Ulangan pemilahan|1|Berwaktu.
Ulangan keselamatan|3|KY di fasilitas.
Puncak: satu shift|1,3|Terima, pilah, olah, bersihkan, lapor.
""", TIPIS)

# ---------------- keluaran ----------------
AGEN = {3: ["construction", "food-manufacturing", "aviation-gh", "agriculture"],
        4: ["building-cleaning", "kaigo", "food-service", "accommodation", "livestock", "fishery", "forestry", "wood-industry"],
        5: ["auto-maintenance", "auto-transport", "jaim-machine-metal", "linen-supply", "railway-track", "shipbuilding", "logistics", "recycling"]}
def polos(x):
    if isinstance(x, dict): x = x.get("id") or x.get("jp") or ""
    return re.sub(r"\{([^|{}]+)\|[^{}]+\}", r"\1", str(x)).strip()
def bab(slug, n):
    b = json.load(open(f"data/ssw/{slug}/bab{n}.json")); b = b.get("bab", b)
    return b[0] if isinstance(b, list) else b
def rujuk(slug, r):
    out = []
    for x in r.split(","):
        n, _, s = x.partition("."); b = bab(slug, int(n))
        if not s: out.append(f"bab{n}.json (seluruh bab: {polos(b['title'])})"); continue
        sub = [u for u in b["subs"] if str(u.get("no", u.get("id"))) == s]
        assert sub, f"{slug} {x} tidak ada"
        out.append(f"bab{n}.json §{s} \"{polos(sub[0]['title'])}\"")
    return "; ".join(out)
ATURAN = re.compile(r"wajib|harus|dilarang|jangan|pastikan|patuhi|tidak boleh|sebelum", re.I)
def bagian(slug, r):
    """sub-bagian yang dirujuk: (id-id sub, babnya bila seluruh bab, daftar sub)"""
    ids, subs, seluruh = set(), [], set()
    for x in r.split(","):
        n, _, no = x.partition("."); b = bab(slug, int(n))
        pilih = [u for u in b["subs"] if not no or str(u.get("no", u.get("id"))) == no]
        if not no: seluruh.add(f"bab{n}")
        subs += pilih; ids |= {u.get("id") for u in pilih}
    return ids, seluruh, subs
def rapi(x, n):
    x = re.sub(r"\s+", " ", polos(x).replace("**", "")); return x if len(x) <= n else x[:n].rsplit(" ", 1)[0] + "…"
def kosakata(slug, r, dipakai):
    ids, seluruh, _ = bagian(slug, r)
    V = json.load(open(f"data/ssw/{slug}/vocab.json"))["items"]
    cocok = [v for v in V if v.get("kata") and v.get("arti") and (set(v.get("src") or []) & ids or v.get("bab") in seluruh)]
    pilih = [v for v in cocok if v["kata"] not in dipakai][:10]
    if len(pilih) < 5: pilih += [v for v in cocok if v not in pilih][:10 - len(pilih)]   # materi habis: ulangi
    dipakai |= {v["kata"] for v in pilih}
    return [f"{polos(v['kata'])}" + (f"（{v['kana']}）" if v.get("kana") and v["kana"] != v["kata"] else "") + " = " + rapi(v["arti"].split(" — ")[0], 60) for v in pilih]
def butir(o):
    if isinstance(o, str): yield o
    elif isinstance(o, list):
        for x in o: yield from butir(x)
    elif isinstance(o, dict):
        for k in ("p", "ul", "ol", "note", "tip", "warn"):
            if k in o: yield from butir(o[k])
def aturan(slug, r, dipakai):
    _, _, subs = bagian(slug, r)
    semua = [t for u in subs for t in butir((u.get("full") or u.get("ringkas") or {}).get("id", [])) if len(t) > 25]
    kuat = [t for t in semua if ATURAN.search(t)]
    pilih = [t for t in kuat if t not in dipakai][:4]
    if len(pilih) < 3: pilih += [t for t in semua if t not in dipakai and t not in pilih][:3 - len(pilih)]
    if not pilih: pilih = (kuat or semua)[:3]
    dipakai |= set(pilih)
    return [rapi(t, 230) for t in pilih]
def rinci(slug, hari):
    dk, da = set(), set()
    for i, (j, r, k) in enumerate(hari, 1):
        yield f"\n### Hari {i}: {j}\n- Sumber: {rujuk(slug, r)}\n- Kegiatan: {k}"
        K, A = kosakata(slug, r, dk), aturan(slug, r, da)
        if not K:   # vocab.json tidak mencakup bagian ini: istilah berfurigana dari teks Jepangnya
            teks = json.dumps([u.get("full") or u.get("ringkas") for u in bagian(slug, r)[2]], ensure_ascii=False)
            T = list(dict.fromkeys(f"{x}（{y}）" for x, y in re.findall(r"\{([^|{}]*[一-龯][^|{}]*)\|([^{}]+)\}", teks) if len(x) > 1))
            T = [t for t in T if t not in dk][:8] or T[:8]; dk |= set(T)
            K = [t for t in T]
            if K: K[0] = "(arti: ambil dari teks Indonesia bagian itu) " + K[0]
        yield "- Kosakata: " + ("; ".join(K) if K else "ambil dari teks sumber (tidak ada di vocab.json)")
        yield "- Aturan / poin dari materi:\n" + ("\n".join("  - " + a for a in A) if A else "  - ambil dari teks sumber")

UMUM = """## Baca dulu
`git fetch origin claude/fervent-tesla-acsjzm && git merge --no-edit FETCH_HEAD`, lalu `docs/KOORDINASI-DUNIA.md` dan `js/latih-ssw.js`.

## Ini game DAN pelajaran
Pemain harus pulang bawa bahasa: tiap hari kosakata (Jepang + cara baca + arti) ditampilkan di adegan `alat`, dipakai lagi di praktik dan kuis; aturan kerja ditampilkan di adegan `aturan` dalam Jepang + Indonesia. Daftar "Kosakata" dan "Aturan / poin" tiap hari di bawah ditarik otomatis dari materi: pakai itu; buang hanya yang tidak cocok dengan judul hari.

## Aturan isi (wajib)
- Satu berkas per bidang: `data/latih-ssw/<slug>.json`, tepat 20 hari, mengikuti daftar di bawah PERSIS (judul, sumber, kegiatan). Jangan ganti urutan.
- Sebelum menulis satu hari, BUKA bagian sumbernya. Semua istilah, fungsi alat, aturan, angka, dan jawaban kuis harus ada di sumber itu atau di `vocab.json` bidangnya. Tidak ketemu = jangan ditulis; catat di laporan akhir.
- Tiap hari punya kunci `"sumber"` berisi rujukan dari daftar.
- Tiap hari minimal 7 adegan, urut: `cerita` pembuka (pelatih menyapa dan bilang target hari ini) → `alat` (≥5 istilah) → `aturan` (≥3 kalimat) → praktik (`urut` / `tahan` / `3d-*`, sesuai kegiatan) → `kuis` ×3 (minimal satu berupa perintah lisan di `jp`) → `cerita` penutup (pelatih menilai dan menyebut besok).
- Dialog Jepang pendek (tingkat N4), furigana `漢字[かんじ]` di semua kanji, arti Indonesia.
- Cerita bersambung: pelatih yang sama, ingat kejadian hari sebelumnya. Hari 1 canggung, hari 20 dipercaya.
- Kuis: pilihan salah masuk akal, posisi jawaban bervariasi.
- Selesai = `node tools/test-latih-ssw.mjs` lulus tanpa `"draf"`, dan hari 1 serta 20 tiap bidang dimainkan di browser 390px.
- Kerjakan satu bidang sampai lulus, commit, baru bidang berikutnya.
"""
EKSTRA = {3: """
## Tugas tambahan Agen 3 (kerjakan DULU, agen 4 dan 5 memakainya)
1. Adegan 3D generik di `js/main-latih.js`, didaftarkan lewat `daftarAdegan`: `3d-angkat` (bawa benda ke tempat), `3d-pilah` (pilah ke wadah), `3d-pasang` (pasang bagian berurutan), `3d-kendali` (ekskavator/forklift/polisher: dua tuas), `3d-pesawat` (pandu dan layani pesawat). Isi diatur lewat JSON; perangkat tanpa WebGL jatuh ke `urut`.
2. Perbesar pulau di `tools/dunia-kyoto/pulau.py` dan render ulang: ada lapangan latihan dengan benda khas tiap bidang, titik "Pelatihan 研修" di lapangan itu (koordinatnya di fungsi `pulau()` di `js/dunia.js`).
"""}
os.makedirs("docs/prompt", exist_ok=True)
for a, daftar in AGEN.items():
    o = [f"# Prompt Agen {a}: pelatihan SSW 20 hari ({len(daftar)} bidang)", "", f"Kamu Agen {a}. Bidangmu: " + ", ".join(daftar) + ".", "", UMUM + EKSTRA.get(a, "")]
    for s in daftar:
        nama, pelatih, puncak, hari, cat = R[s]
        assert len(hari) == 20, (s, len(hari))
        o += ["", f"## {nama} — `data/latih-ssw/{s}.json`", f"Sumber: `data/ssw/{s}/`. Pelatih: {pelatih}. Puncak hari 20: {puncak}." + (f"\n\n**{cat}**" if cat else ""), ""]
        o += list(rinci(s, hari))
    open(f"docs/prompt/agen-{a}.md", "w").write("\n".join(o) + "\n")
print(sum(len(v) for v in AGEN.values()), "bidang,", sum(len(R[s][3]) for s in R), "hari")
