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

## Hemat build (jatah gratis 500 build/bulan)

- **Build watch paths** aktif di semua proyek: tiap proyek hanya build ulang kalau folder
  miliknya (kolom `paths` di `projects.json`) berubah. Update soal SSW saja = 1 build
  (shirose-ssw-soal-1), bukan 7. Web build ulang untuk perubahan di luar folder soal/audio.
  Perubahan file `.md` tidak memicu build apa pun.
- Mengubah `tools/cf-pages/build.py` atau `projects.json` memicu ketujuh proyek — lakukan jarang.
- **Kalau menambah folder ke `paths`, minta pemilik akun menyamakan Build watch paths proyek
  itu (dan Exclude paths proyek web) di dashboard Cloudflare.** Kalau tidak, folder baru tidak
  ikut memicu build.
- Preview deployment dimatikan: push ke branch selain `main` tidak membangun apa pun.
- Gabungkan beberapa perubahan dalam satu PR; satu PR yang menyentuh SSW + JLPT = 2–4 build.
- Hanya 1 build berjalan sekaligus; sisanya antre.

## Audio dari R2 (media.shirosenihongo.com)

Semua file milik proyek `*-audio` (audio/choukai, audio/vv, data/jft/ppt/*/a/) sekarang disajikan dari bucket R2
`shirose-audio` lewat `https://media.shirosenihongo.com` (CORS terbuka, cache 30 hari). Web me-redirect (302)
path itu ke domain tersebut (lihat `base` di `projects.json`). Proyek Pages `*-audio-1` tetap ada sebagai cadangan.
Audio baru harus diunggah ke bucket dengan key = path di repo (mis. `audio/choukai/n3/xx.mp3`).
