---
name: pabrik-reel
description: Pabrik reel Shirose dari rencana sampai evaluasi - cari reel yang sedang berhasil, susun rencana seminggu, produksi MP4, siapkan jadwal, lalu baca angkanya untuk minggu berikutnya. Pakai saat pengguna bilang "pabrik reel", "reel factory", "rencanain konten seminggu", "bikin reel minggu ini", "produksi reel nomor 2", atau "gimana hasil minggu lalu".
---

# pabrik-reel

Merangkai skill yang sudah ada menjadi satu putaran mingguan. Skill ini tidak menggantikan isinya: muat skill yang disebut di tiap tahap dan ikuti.

Pemakaian: `/pabrik-reel rencana` · `/pabrik-reel buat <nomor>` · `/pabrik-reel evaluasi`. Tanpa argumen: baca catatan, lalu kerjakan tahap berikutnya yang belum selesai.

## Catatan (wajib di repo)

Skill `ig-*` menulis ke `~/.claude/instagram/`, yang hilang saat sesi cloud berakhir. Di sini semuanya disimpan di `docs/konten-ig/` (tidak ikut dipublikasikan ke situs):

- `suara.md` = `voice.md`: apa yang dijual, untuk siapa, 3-4 tema, gaya bahasa
- `contoh.md` = `swipe.md`: reel orang lain yang berhasil, beserta akun asalnya
- `rencana.md` = `plan.md`: rencana minggu berjalan
- `hasil.md` = `log.md`: satu baris per reel: tanggal, judul, rumus hook, durasi, tayangan, tahan 3 detik, kirim, follow baru

Baca yang ada sebelum mulai. Commit setelah berubah. Jangan menyimpan data pribadi siswa atau isi DM.

## 1. Rencana

1. `suara.md` belum ada: ambil fakta produk dari repo, lalu tanyakan hanya yang tidak bisa ditemukan.
2. Cari bukti dengan `ig-viral`. Pengguna yang memilih atau menyetujui akunnya. Jangan login dan jangan mengeruk data massal. Tiru rumusnya, bukan videonya.
3. Susun minggu dengan `ig-plan`. Mulai dari 3-5 reel seminggu; menambah jumlah baru masuk akal kalau mutunya bertahan.
4. Tulis naskah tiap reel dengan `ig-reel` (3 pilihan hook) dan caption dengan `ig-caption`. Kalimat Jepang harus diperiksa: kanji, cara baca, arti, dan level JLPT-nya.
5. **Berhenti.** Tampilkan semua naskah dan minta persetujuan sebelum produksi.

## 2. Buat

Hanya naskah yang sudah disetujui. Ikuti `.claude/agents/tim-video.md`, termasuk standar video Shirose dan pemeriksaan hasilnya.

- Pakai rekaman layar asli Shirose untuk fitur. Jangan mengarang fitur, angka, atau testimoni.
- Kredit berbayar (suara, gambar, video AI): sebutkan perkiraan biayanya dan tunggu izin.
- Beberapa reel dikerjakan berurutan. Subagent paralel hanya kalau pengguna memintanya, karena memakan jatah Claude lebih cepat.
- Serahkan MP4, sampul, dan caption. Video besar tidak di-commit.

## 3. Jadwal

Bawaan: pengguna mengunggah sendiri. `zernio-publish` hanya bila pengguna meminta, akunnya sudah tersambung, dan ia menyetujui video, caption, akun, serta jamnya. Persetujuan naskah bukan persetujuan unggah.

## 4. Evaluasi

1. Minta angka Insights (tangkapan layar cukup), catat di `hasil.md`.
2. Baca dengan `ig-audit`: bandingkan dengan median akun sendiri, bukan tayangan mentah.
3. Putuskan per reel: buat versi baru, ubah hook, atau hentikan. Di bawah 10 reel, sebutkan bahwa datanya belum cukup untuk menarik pola.
4. Keputusan itu menjadi masukan tahap 1 minggu berikutnya.
