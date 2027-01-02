# Koordinasi: Dunia (kedatangan, kerja, pelatihan SSW)

Baca dulu sebelum mulai. Tiap agen hanya menyentuh berkas di jalurnya.

## Aturan semua agen
- Mulai dari pondasi: `git fetch origin claude/fervent-tesla-acsjzm && git merge --no-edit FETCH_HEAD` (lewati bila sudah masuk `main`).
- Bahasa antarmuka Indonesia, dialog Jepang pakai furigana `漢字[かんじ]` + arti.
- `js/dunia.js` dipakai bersama: ubah sesedikit mungkin, logika taruh di berkas sendiri.
- `?v=` dan `CACHE` di `sw.js`: kerjakan paling akhir, sesudah menggabung `main` terbaru (`python3 tools/dunia-kyoto/naik.py <tag>`). Bentrok tag: ambil salah satu, jalankan `naik.py` lagi.
- Cek di browser (layar HP 390px) sebelum bilang selesai. Buat PR draft sendiri.

## Jalur
| Agen | Tugas | Berkas milik |
|---|---|---|
| 1 | Kedatangan | `js/tiba-*.js` (baru), `js/dunia-bandara.js`, `js/dunia-komik.js`, `js/dunia-awal.js`, adegan `haneda`/`bandara` di `js/dunia.js` |
| 2 | Kerja di Sendagi + misi harian HP | `js/kerja-*.js` (baru), `js/main-maid.js`, `data/cerita-kerja/` |
| 3 | Pulau diperbesar + adegan 3D + pelatihan 4 bidang | `tools/dunia-kyoto/pulau.py`, render pulau, `js/latih-*.js`, `js/main-latih*.js` |
| 4 | Pelatihan 8 bidang | `data/latih-ssw/<bidangnya>.json` |
| 5 | Pelatihan 8 bidang | `data/latih-ssw/<bidangnya>.json` |

Pembagian 20 bidang (nama berkas):
- Agen 3: construction, food-manufacturing, aviation-gh, agriculture
- Agen 4: building-cleaning, kaigo, food-service, accommodation, livestock, fishery, forestry, wood-industry
- Agen 5: auto-maintenance, auto-transport, jaim-machine-metal, linen-supply, railway-track, shipbuilding, logistics, recycling

Rincian tugas tiap agen (per adegan, per hari, kosakata, aturan): `docs/prompt/agen-1.md` … `agen-5.md`. Agen 3–5 dibuat `tools/latih-ssw/rencana.py`.

## Kontrak pelatihan (`js/latih-ssw.js`)
Satu berkas per bidang, **20 hari**. Tombol "Pelatihan 研修" di tiap pulau sudah memanggilnya.
```json
{ "slug": "construction", "nama": "Konstruksi", "hari": [ { "n": 1, "judul": "Perkenalan alat", "adegan": [ ... ] } ] }
```
| `t` | isi |
|---|---|
| `cerita` | `siapa, jp, id, ikon?` |
| `alat` | `daftar: [[ikon, jp, arti, fungsi]]` |
| `aturan` | `judul?, daftar: [[jp, id]]` |
| `kuis` | `tanya, jp?, pilihan: [..], benar: indeks, jelas?` |
| `urut` | `judul, langkah: [[jp, id]]` (urutan benar) |
| `tahan` | `judul, ikon, jp, kali?` |
| `3d-<nama>` | bebas; daftarkan dengan `daftarAdegan("3d-<nama>", (wadah, adegan, lanjut) => {})` |

Tambahkan `"draf": true` selama belum 20 hari. Tes: `node tools/test-latih-ssw.mjs`. Contoh: `data/latih-ssw/construction.json` (baru 2 hari).

Alur: hari 1 kenal alat dan aturan, hari 2 kerja ringan, makin berat, hari 20 praktik puncak (konstruksi: ekskavator/bulldozer; penerbangan: penanganan pesawat; makanan: packing).
Bahan dari `data/ssw/<slug>/` (materi pelajaran: hanya dibaca). Jangan mengarang aturan keselamatan atau istilah; yang butuh lisensi di dunia nyata (mis. ekskavator) sebutkan.

## Sudah ada di pondasi
- Immerse dan 3D Mata dikembalikan.
- Mesin pelatihan + format + tes.
