# Cloudflare Pages — Shirose Nihongo

Akun Cloudflare: randitsmuhamad50@gmail.com (account id `96f1c41065f5c55129a99872e5fb4802`).
Semua proyek tersambung ke repo `shirose-nihongo/shirose-nihongo.github.io`, branch `main`.

**Cara deploy: cukup merge ke `main`.** Setiap push ke `main` otomatis membangun ulang
ketujuh proyek di bawah. Tidak perlu login Cloudflare, tidak perlu wrangler.

| Proyek Cloudflare      | Alamat                                  | Build command                                   | Isi |
|------------------------|-----------------------------------------|--------------------------------------------------|-----|
| shirose-nihongo        | https://shirose-nihongo.pages.dev       | `python3 tools/cf-pages/build.py web`        | tampilan web + `_redirects` ke proyek lain |
| shirose-jlpt-soal-1    | https://shirose-jlpt-soal-1.pages.dev   | `python3 tools/cf-pages/build.py jlpt-soal`  | jlpt/, choukai/, assets/jlpt/, data/silabus/, data/kanji-strokes/ |
| shirose-jlpt-audio-1   | https://shirose-jlpt-audio-1.pages.dev  | `python3 tools/cf-pages/build.py jlpt-audio` | audio/choukai/n1–n5, audio/vv/n1–n5, audio/vv/kana |
| shirose-jft-soal-1     | https://shirose-jft-soal-1.pages.dev    | `python3 tools/cf-pages/build.py jft-soal`   | data/jft/ppt/, data/jft/slide/ |
| shirose-jft-audio-1    | https://shirose-jft-audio-1.pages.dev   | `python3 tools/cf-pages/build.py jft-audio`  | audio/choukai/jft, audio/vv/ir0–ir2, data/jft/ppt/*/a/ |
| shirose-ssw-soal-1     | https://shirose-ssw-soal-1.pages.dev    | `python3 tools/cf-pages/build.py ssw-soal`   | assets/ssw/, data/ssw/, ssw-materials/ |
| shirose-ssw-audio-1    | https://shirose-ssw-audio-1.pages.dev   | `python3 tools/cf-pages/build.py ssw-audio`  | audio/vv/ssw-bc/ |

Output directory semua proyek: `dist`.

## Aturan untuk yang menambah soal/audio

1. Simpan file di folder yang sudah tercantum di `projects.json` (kolom `paths`). Kode web
   tetap memakai path biasa (mis. `audio/choukai/n3/...`); web otomatis me-redirect ke proyek
   pemiliknya.
2. Folder baru di luar daftar itu ikut masuk proyek **web**. Kalau isinya soal/audio besar,
   tambahkan foldernya ke `paths` proyek yang cocok di `projects.json` dalam PR yang sama.
3. Batas Cloudflare Pages per proyek: **20.000 file** dan **25 MB per file**. `build.py` gagal
   dengan pesan jelas kalau terlewati. Kalau satu proyek penuh, buat proyek `-2`
   (mis. `shirose-jlpt-audio-2`) dan bagi `paths`-nya — minta pemilik akun membuatkan proyeknya.
4. Cek lokal sebelum PR: `python3 tools/cf-pages/build.py <proyek>` lalu lihat ringkasan jumlah file.
5. Jangan commit `.env`, kunci API, atau file `service-account*.json`.

Paket gratis hanya menjalankan 1 build sekaligus; build lain masuk antrean, jadi deploy
penuh setelah merge bisa makan 10–20 menit.
