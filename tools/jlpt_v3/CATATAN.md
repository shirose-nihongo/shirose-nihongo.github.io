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
