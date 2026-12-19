"""Buat tools/dunia-aset/ASET-WISATA-FOTO.md: prompt foto per tempat wisata dari data/wisata.json."""
import json
d = json.load(open("data/wisata.json", encoding="utf-8"))
L = ["# Foto tempat wisata (opsional) — render di Gemini\n",
     "Peta Jepang sekarang memakai data peta nyata (tidak perlu gambar peta dari Gemini). Gemini hanya dipakai untuk **foto/ilustrasi tiap tempat**, yang tampil di kartu info saat pin diketuk.\n",
     "Simpan tiap gambar sebagai `assets/wisata/<id>.webp` (rasio 3:2, lebar 1200 px cukup). Kalau file belum ada, kartu tetap jalan tanpa foto.\n",
     "Catatan: Gemini bisa salah detail bentuk tempat nyata. Cek hasilnya; kalau mau akurat, pakai foto sendiri atau foto berlisensi bebas.\n",
     "## Templat (ganti isi dalam kurung siku)\n",
     "```\nA photorealistic travel photograph of [NAMA EN] ([JP]) in Japan: [KETERANGAN]. Natural daylight, wide 3:2 composition, vivid but realistic colors, sharp detail, no text, no watermark, no logos, no close-up of people.\n```\n",
     "## Daftar (id → bahan prompt)\n", "| File | Nama | Keterangan singkat untuk prompt |", "|---|---|---|"]
for w in d["wilayah"]:
    for s in w["spot"]:
        L.append(f"| `{s['id']}.webp` | {s['nama']} ({s['jp']}) | {s['ket']} |")
open("tools/dunia-aset/ASET-WISATA-FOTO.md", "w", encoding="utf-8").write("\n".join(L) + "\n")
print(len(L) - 11, "baris")
