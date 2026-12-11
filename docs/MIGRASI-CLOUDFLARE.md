# Migrasi GitHub Pages -> Cloudflare Pages + R2 (repo private)

## Susunan akhir
| Bagian | Dimana |
|---|---|
| Situs + buku SSW (`assets/ssw`, gambar halaman, ~11.300 file) | Cloudflare Pages (dari repo GitHub private, build `bash tools/pages-build.sh`, output `dist`) |
| `audio/` (mp3, ~6.700 file) | R2 bucket `shirose-media`, disajikan di path yang SAMA lewat `functions/` (kode tidak berubah) |
| Backend | Cloudflare Workers (`cloudflare/mensetsu-worker.js`, dll) |
| Database & login | Firebase (Firestore + Auth), tetap |

Alasan: Pages free maks 20.000 file/situs dan 25 MiB/file; repo punya >22.000 file.

## Urutan aman (situs lama tidak mati)
1. Buat bucket R2 `shirose-media`, buat API token R2 (Object Read & Write, hanya bucket itu).
2. GitHub -> Settings -> Secrets and variables -> Actions: isi `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`.
3. Jalankan workflow **Sinkron media ke Cloudflare R2** (Actions -> Run workflow). Upload pertama ~1,3 GB, ~6.700 file.
4. Cloudflare -> Workers & Pages -> Create -> Pages -> Connect to Git -> pilih repo.
   Build command `bash tools/pages-build.sh`, output `dist`. Binding R2 `MEDIA` -> `shirose-media` sudah di `wrangler.toml`.
5. Tes di URL `*.pages.dev` (branch lain dapat preview URL sendiri). Cek audio memutar & bisa di-seek, gambar SSW muncul.
6. Firebase Console -> Authentication -> Settings -> **Authorized domains**: tambah `shirosenihongo.com` dan `<proyek>.pages.dev`.
   Kalau API key dibatasi per domain (Google Cloud -> Credentials), tambahkan juga di sana.
7. Pindah domain `shirosenihongo.com` ke Cloudflare (Pages -> Custom domains). Naikkan `CACHE` di `sw.js` satu angka.
8. Setelah situs live di Cloudflare dan normal beberapa hari: GitHub repo -> Settings -> Change visibility -> Private.
   (GitHub Pages lama otomatis mati di akun gratis; itu normal.)

## Catatan
- Buku SSW statis di Pages (tidak dihitung). Sisa ruang Pages sekitar 8.700 file; bila buku SSW tumbuh melewati itu, pindahkan lagi ke R2.
- Function R2 (hanya audio) menghitung sebagai request Workers (free 100.000/hari). Bila lewat, pakai Workers Paid ($5/bln, 10 juta/bln)
  atau pasang domain publik di bucket (mis. `media.shirosenihongo.com`) dan ubah URL di kode.
- Workflow `voice-pack` masih commit audio ke repo; `r2-sync` jalan setelah selesai. Repo tetap menyimpan audio (aman sebagai backup).
- Tanpa `--delete`: menghapus file di repo TIDAK menghapus di R2.
- Repo private tidak menyembunyikan file yang sudah dideploy; konten yang harus tertutup perlu login/signed URL.
