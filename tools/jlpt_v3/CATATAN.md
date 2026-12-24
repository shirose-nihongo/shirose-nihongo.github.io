# Paket JLPT v3 — catatan produksi

Target: 50 paket baru per level (250). N1 mulai full-31; N2–N5 mulai full-21.
Dicicil per batch 5 paket per level; pemilik situs mengecek sampel tiap batch.
BELUM didaftarkan di `jlpt/index.json` (belum tampil di situs). Jangan daftarkan / merge tanpa persetujuan.

## Cara kerja

`node tools/jlpt_v3/build.mjs n5-22` — sumber di `<lv>-<no>/{bahasa,dokkai,choukai}.mjs`.
Pilihan pertama = jawaban benar (builder yang mengacak). Builder menolak jumlah soal salah dan soal kembar.
Audit repo: `tools/jlpt_audit/audit.mjs` hanya membaca paket yang ada di index dan tidak mendukung N1.

## Pelajaran dari putaran 1 (tulis sepanjang ini sejak awal, jangan ditambal belakangan)

Median huruf dialog (課題 / ポイント / 概要 / 統合) dan total 読解:

| Level | 課題 | ポイント | 概要 | 統合 | 読解 |
|---|---|---|---|---|---|
| N1 | 300 | 300 | 240 | 500 | 5.200+ |
| N2 | 275 | 275 | 220 | 500 | 3.800+ |
| N3 | 225 | 200 | 175 | — | 1.800+ |
| N4 | 140 | 150 | — | — | 750+ |
| N5 | 85 | 105 | — | — | 620+ |

- N5/N4: teks tercetak pakai spasi (分かち書き); N5 pakai kanji dasar saja.
- 組み立て: hindari adverbia yang bisa pindah (ほとんど, 毎晩) — urutan harus cuma satu.
- Pengecoh yang bisa diterima sebagai jawaban kedua (mis. 先大会, にすぎない) diganti.
- 発話表現 / 即時応答 gampang kembar dengan bank lama; builder akan menolak.

## Topik yang sudah dipakai (jangan diulang)

- n5-21: janji RS; naik sepeda; museum salah pintu; klub olahraga; hari libur; bekal piknik; belanja pesta; jumlah fotokopi; jam nonton; lantai toko; obat; bantu di rumah; alasan absen pesta; musim favorit; kakak di bank; tas tertinggal; berangkat naik bus; hari tes.
- n4-21: perpustakaan libur; tenis/film; jalan satu stasiun; kerja di toko roti; kelas bahasa Jepang; hobi masak; formulir ryokou seminar; tas piknik; teh rapat; flu; tur pabrik; pelayan baru; piring kertas; bukti alamat; berhenti konbini; ryokan Kyoto; kota berubah; restoran berisik; sepeda ke kantor; roti; apartemen gelap.
- n3-21: kartu kantin; masak menyesuaikan; pindah rapat; minta tolong; ponsel di kamar; bersih-bersih kota; bertanya jalan; gedung olahraga; sepeda ke kantor; AC ruang rapat; festival budaya; paspor; relawan perpustakaan; gelas restoran; presentasi masakan; kerja kafe; Okinawa; kantor jauh; murid bertanya; vacuum cleaner; kereta berhenti; sarapan; makan bersama diundur; kamus.
- n2-21: ruang rapat tanpa proyektor; lupa; kotak pengembalian; aplikasi peta; tenggat; mendengarkan; pabrik sayur; catatan kesalahan; toko buku; ponsel anak SD; ilmu berguna; kelas musim gugur; salam; presentasi produk; daftar pustaka; kelas masak; laporan dinas; relawan festival; pindah kantor; restoran cepat; laporan tanpa opini; Hokkaido; wawancara kerja; medical check; foto makanan; cara bertanya; olahraga; pertokoan; bantuan pindahan; wisata kantor; kegiatan relawan.
- n1-31: sistem klaim biaya; membaca peta; menunggu anak; efisiensi; penjelasan pakar; kebiasaan; keterangan museum; tradisi sake; kerja dari rumah; bosan; hibah kegiatan; berani bertanya; pengajuan dinas; sampel pameran; alas baca buku; foto beasiswa; piring menu baru; pindah desa; wadah teh; orisinalitas skripsi; berhenti jadi manajer; toko lama; maraton; resep; urutan melapor; satwa masuk kota; bicara di depan umum; naskah bab 3; ruang rapat; kuliah warga.
- n5-22: bento rapat; kumpulkan tes; bus rumah sakit; belanja telur; tempat janjian; baju presentasi; pinjam buku; telat ambil PR; hobi libur; toko bunga; tes menyimak; pindah rumah; jam pelajaran; memo ibu; hafal kanji; ulang tahun; jadwal bus; karangan kota.
- n4-22: meja karyawan baru; periksa demam; alas hanami; revisi karangan; jemuran; bus ke taman; tiket shinkansen; tiket bioskop; jemput ibu; jogging; salon libur; apartemen baru; cita-cita; lokasi pesta; buang sampah; kelas pindah; payung stasiun; memo telepon; kebun kakek; kelas olahraga; kotatsu.
- n3-22: pelatihan karyawan; bahan presentasi; persiapan pindahan; kelas masak; susun roti; pesta internasional; berhenti gym; kafe; pilih perusahaan; bus jarang; cat parkiran; kerja sambilan; bangun pagi; sayur bengkok; reuni; paket tak terkirim; sumimasen; tanaman; shift; guru matematika; cermin lift; perjalanan tanpa rencana; museum; surat tangan.
- n2-22: undangan produk; kamp seminar; lapor pindah; halaman rekrutmen; resepsi kuliah umum; sewa kamar; pameran celup; ganti kerja sambilan; penitipan anak; target pembeli; daun gugur; 10.000 langkah; rapat tanpa bantahan; beres-beres; peta; perbaikan atap; pelatihan; klub olahraga; setelan cetak; keheningan; nilai ulasan; penawaran kursi; jam tubuh; buku manual; kios tanpa penjaga; tempat sampah wisata; catatan tangan; seragam; cat air; kebun kota; penanak nasi.
- n1-32: tamu Vietnam; persetujuan riset; pamflet wisata; aula pelatihan; promosi buku; novelis; retensi karyawan; dialek; pindahan; kelas menulis; tetangga; seni tradisi; sebab kecelakaan; diskon pasar; layanan perbaikan; peta perpustakaan; antrean makan siang; tur sehari; kuliah ditunda; rumput liar; bantahan rapat; suhu ruangan; notulen lama; kerja yang disukai; foto dan ingatan; penanam hutan; ketenangan perpustakaan; saran otomatis; ruang rapat berbayar; warna tanpa nama.

## Progres batch 1 (5 paket per level)

Selesai: n1-31..32, n2-21..22, n3-21..22, n4-21..22, n5-21..22. Sisa 15: n1-33..35, n2-23..25, n3-23..25, n4-23..25, n5-23..25.

## Aturan tambahan (putaran 2)

- ポイント理解: jangan selalu taruh jawaban di akhir dialog. Di separuh soal, tambahkan pengecoh yang ditolak SESUDAH jawaban.

## Topik putaran 3

- n5-23: beli roti; piknik gunung; angkat kursi; obat flu; jalan ke kantor pos; hari buang botol; kado cangkir; alasan belajar; hari berkunjung; kacamata guru; Hokkaido; nonton film; kulkas kosong; festival; kelas bahasa.
- n4-23: koper liburan; mesin pinjam buku; toko roti; latihan gempa; kado perpisahan; resepsionis RS; titip ikan; ganti ruang rapat; parkir sepeda; bekal; konser; PR tertinggal; toko bento; masak di rumah; libur akhir pekan; dompet ditemukan; belajar renang; kelas memasak.
- n3-23: presentasi kampus; janji dokter; pesta sambutan; bersih sungai; daftar tur; buku robek; kuliah Hokkaido; ponsel sebelum tidur; maraton panas; oven rusak; keigo; pindah meja; barang tertinggal; tidur sebelum ujian; perahu taman; menolak permintaan; kata hujan; buku catatan gagal; sewa sepeda; jalan satu stasiun.
- n2-23: majalah; eksperimen; pesta hotel; panduan sampah; angket produk; tolak jabatan; toko roti; tema skripsi; relawan maraton; datang pagi; perbaikan furnitur; burung pipit; porsi nasi; surat tangan; antar kulkas; cahaya pagi; ruang rapat; kursus warga; delegasi; jalan permukiman; minta maaf; salah saat bicara; kerja dari rumah; kemampuan bertanya; pusat pelatihan.
- n1-33: antologi; simposium; sistem reimburse; pameran cetak; laporan hibah; remake film; tidak buka cabang; bioskop kampung; teater; ganti dokter; guru les; pujian; kebisingan; cuti musim panas; teh pagi; editor; festival RT; pelatihan kantor; kerja sampingan; lupa; istilah ahli; buku bunga; label museum; riset dasar; penerjemahan; restorasi lukisan; batasan wisatawan; ilusi paham; hibah riset; pendengar baik.

Selesai setelah putaran 3: n1-31..33, n2-21..23, n3-21..23, n4-21..23, n5-21..23. Sisa 10: n1-34..35, n2-24..25, n3-24..25, n4-24..25, n5-24..25.

Catatan panjang: draf pertama N1/N2/N3 konsisten 15–25% lebih pendek dari target. Tulis paragraf 読解 3–4 kalimat lebih panjang dan dialog 2 giliran lebih banyak dari yang terasa cukup.

## Topik putaran 4

- n5-24: toko roti libur; apel di toko buah; mandi sebelum makan; kirim paket/berangkat jam; kereta jalur; kembalikan buku; minum jus; pindah karena bising; bantu toko ayah; di depan taman; ulang tahun tanggal 8; diantar kakak; tas tak muat buku; kucing; salah beli gula; jadwal pusat olahraga; karangan sekolah.
- n4-24: angkat kursi; kumpul laporan; jemput orang tua; ongkos paket; kunjungan pabrik; larangan alkohol; arang BBQ; formulir fotokopi; kantor pindah; kelas masak; tes menyimak; anjing tetangga; festival perahu; bus bandara; bank jauh; fotokopi rusak; surat teman; halte bus; surat kakek; lowongan paruh waktu; sayur di balkon.
- n3-24: beasiswa; serah terima kerja; mesin cuci; studi wisata; ulang tahun kakek; loket pindah; bus berubah; dapur; konser batal; laporan hilang; lomba pidato; gitar ayah; buang makanan; memo; binatu; festival foto; lift; bangun pagi; kartu perpustakaan; tanya jalan; bekal anak; penerjemah RS; lomba foto; agenda kertas.
- n2-24: brosur tur; salinan artikel; pindah meja; menu musim panas; bersih pantai; game ponsel; tukang taman; dinas kereta; perpustakaan malam; pabrik kecil; klub tenis; kamus kertas; pemandian umum; penempatan kerja; stok makanan; dokter gigi; kurang gerak; kegiatan relawan; penawaran cetak; parkir sepeda; garansi; baca keras; bosan; coretan buku; perajin wagashi; terjemahan otomatis; kebiasaan; pasar loak; memperbaiki tas.
- n1-34: pesta hotel; data presentasi; relawan museum; tomat; gudang darurat; aktor panggung; ujian sertifikat; toko roti libur 2 hari; berhenti bersepeda; tanaman air; koki ke kebun; nama awan; berbagi kegagalan; taman bermain; pindah rumah tertunda; jeda musik; rapat panjang; kuliah warga; survei kantin; pemilik kafe; reservasi lab; diam di rapat; aplikasi peta; obrolan kantor; lukisan kesemek; nenek bidan; uang jajan; ahli dan warga; pusat pelatihan; papan nama tulisan tangan.

Selesai setelah putaran 4: n1-31..34, n2-21..24, n3-21..24, n4-21..24, n5-21..24. Sisa 5: n1-35, n2-25, n3-25, n4-25, n5-25.

## Topik putaran 5

- n5-25: belajar di perpustakaan; kamar kecil; nonton film + buku masak; jadwal bus RS; kemeja; bantu tamu; minuman ke taman; fotokopi; janji pesta; jadwal obat; jalan ke kantor pos; adik demam; renang; tas; bus kantor; telur murah; sepatu baru; jalan pagi.
- n4-25: air mati asrama; gula vs garam; kartu pos toko kacamata; senam radio; kelas bahasa kota; bersepeda ke laut; bantu pindahan; bekal tamu; pelajaran masak; kartu asuransi; belanja roti; tur Hokkaido; pinjam buku; fotokopi dua sisi; berhenti kerja sambilan; klub nyanyi; keran bocor; cuaca; kacamata; toko roti baru; ajak teman tenis.
- n3-25: pesta penyambutan; sumber grafik; air panas apartemen; relawan perbaiki buku; pilih penginapan; pesan kertas; belajar masak; les bimbel; kafe tutup; sopir bus; jemuran; karangan; bangun pagi; lampu istirahat siang; anak menumpahkan susu; rapat ganti jam; sampah plastik; hujan; barang tertinggal; foto makanan; bicara cepat; kotak surat pertokoan; kelas masak warga; kursi perpustakaan.
- n2-25: sesi tanda tangan; pelatihan keselamatan lab; stan festival; peserta magang asing; pinjam di perpustakaan cabang; les piano; pelatihan komplain; toko bunga; pemandian; tema skripsi; bekal; bicara di rapat; turis desa; telepon pelanggan; tulis 3 hal baik; kurir; hemat kertas; tur sehari; kursi terlambat; lupa nama; donasi buku; cerita gagal; cek AC; api masak; musik sore; hadiah; keterangan museum; seragam; ragu-ragu; beasiswa; balasan lambat.
- n1-35: katalog museum; kamp seminar; lighting teater; pesanan wagashi; migrasi sistem akuntansi; keramik; kelas masak akhir pekan; kembang api musim gugur; pendaki; mainan TK; proposal lolos; nama tempat lama; SIM lansia; cara bertanya; fotokopi antarperpustakaan; jendela; FAQ produk; kebun sewa; tarif balai budaya; pemoles sepatu; pesan kartu nama; "aku paham"; frasa klise; rak buku kembalian; catatan gagal; pelatih paduan suara; pohon jalan; kemudahan penjelasan; subsidi usaha; menanam benih.

Batch 1 selesai: 25 paket (n1-31..35, n2..n5 full-21..25). Belum masuk jlpt/index.json.
