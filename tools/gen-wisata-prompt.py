"""Buat tools/dunia-aset/ASET-WISATA-FOTO.md: (A) prompt ilustrasi peta pakai gambar referensi,
(B) prompt foto tempat wisata dalam grid 2x2 (4 tempat per gambar, hemat)."""
import json
d = json.load(open("data/wisata.json", encoding="utf-8"))
CUE = {
 "kuil": "temple/shrine architecture clearly visible (roofs, gates, lanterns), serene",
 "alam": "the natural landscape as the main subject, wide scenic view",
 "kota": "the streets and buildings of the area, lively but not crowded",
 "kastel": "the whole castle with stone walls and tiered roofs, framed by trees or a moat",
 "onsen": "the hot-spring town or bath, soft rising steam, warm lantern light, traditional wooden buildings",
 "kuliner": "the signature local food or food street, appetizing, warm light",
 "festival": "festival atmosphere with lanterns, floats or dancers, evening glow",
 "budaya": "the cultural or historic site, respectful composition",
 "hiburan": "the attraction's recognizable main feature, bright cheerful daylight",
}
L = ["# Aset Gemini untuk Peta Wisata Jepang\n",
 "Peta interaktif di web memakai **data peta nyata** (bentuk akurat), jadi gambar Gemini dipakai sebagai **ilustrasi tambahan** yang muncul saat daerah/tempat diketuk — bukan sebagai peta yang bisa diketuk (Gemini sering menggeser garis pantai, sehingga pin jadi meleset).\n",
 "File tampil otomatis kalau ada, dan disembunyikan kalau belum ada. Simpan di:\n- `assets/peta/jepang.webp` dan `assets/peta/<daerah>.webp` (ilustrasi peta, bagian A)\n- `assets/wisata/<id>.webp` (foto tempat, bagian B)\n",
 "---\n", "# A. Ilustrasi peta (mulai dari sini) — 9 gambar\n",
 "Untuk tiap gambar: **unggah file referensinya ke Gemini** (ada di folder `tools/dunia-aset/ref/`), lalu tempel prompt. Referensi ini membuat bentuk pulau, pantai, dan batas prefektur ikut persis.\n",
 "## A1. Seluruh Jepang — referensi `ref-jepang.png`, rasio 9:10 (portrait)\n",
 "```\nRedraw the uploaded map as a beautiful, highly detailed realistic cartographic map in the style of a modern online map (Google Maps terrain look). KEEP the exact coastline, island shapes, positions and prefecture borders from the uploaded image; do not move, rotate, crop or redraw the geography. Land: natural greens with subtle terrain shading showing mountain ranges (Japanese Alps, Hokkaido highlands), rivers and lakes (Lake Biwa) in blue, thin roads and railway lines between major cities, sea with soft depth shading and fine wave texture. Add small, tasteful illustrated landmark icons at their real locations: Sapporo TV tower, lavender field in Hokkaido, Matsushima islands, Tokyo Skytree, Kamakura Great Buddha, Mount Fuji, Shirakawa-go farmhouse, Fushimi Inari torii, Osaka Castle, Itsukushima floating torii, Sakurajima volcano, Okinawa shisa lion. Keep icons small so the map stays the hero. No text, no letters, no numbers, no watermark.\n```\n",
 "## A2–A9. Peta per daerah — referensi `ref-<daerah>.png`, rasio 9:10\n",
 "Templat (ganti `[DAERAH]` dan `[IKON]`; unggah `ref-<daerah>.png`):\n",
 "```\nRedraw the uploaded map of the [DAERAH] region of Japan as a highly detailed realistic cartographic map in the style of a modern online terrain map. KEEP the exact coastline, island shapes and prefecture borders of the uploaded image; do not move, crop or redraw the geography. Land in natural greens with terrain shading (mountains, valleys, forests), rivers and lakes in blue, roads and railway lines connecting the main cities, sea with soft depth shading. Add small illustrated landmark icons at their real locations: [IKON]. No text, no letters, no numbers, no watermark.\n```\n",
 "| Referensi → simpan sebagai | `[DAERAH]` | `[IKON]` |", "|---|---|---|"]
for w in d["wilayah"]:
    ik = ", ".join(s["cari"] for s in w["spot"])
    L.append(f"| `ref-{w['id']}.png` → `{w['id']}.webp` | {w['nama']} | {ik} |")
L += ["\nCek hasil: bentuk pulau harus sama dengan referensi. Kalau Gemini mengubah bentuknya, ulangi dengan menambahkan `Match the uploaded image's geography exactly, like tracing paper.` di awal.\n",
 "---\n", "# B. Foto tempat — grid 2×2 (4 tempat per gambar)\n",
 "Satu render menghasilkan 4 foto sekaligus. Setelah jadi, kirim gambarnya ke saya: saya potong jadi 4 file `assets/wisata/<id>.webp`. **Urutan kotak: kiri-atas, kanan-atas, kiri-bawah, kanan-bawah** sesuai daftar di tiap prompt.\n",
 "Templat:\n",
 "```\nA 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: [1]. Top-right: [2]. Bottom-left: [3]. Bottom-right: [4]. No text, no watermark, no logos, no readable signboards, no close-ups of people.\n```\n",
 "Prompt siap tempel:\n"]
n = 0
for w in d["wilayah"]:
    L.append(f"### {w['nama']} ({w['jp']})\n")
    sp = w["spot"]
    for i in range(0, len(sp), 4):
        g = sp[i:i + 4]
        cells = " ".join(f"{pos}: {s['cari']} in Japan ({s['jp']}), {CUE[s['kat']]}." for pos, s in zip(["Top-left", "Top-right", "Bottom-left", "Bottom-right"], g))
        ids = ", ".join(f"`{s['id']}`" for s in g)
        L.append(f"**Grid {n + 1}** — urutan: {ids}\n```\nA 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. {cells} No text, no watermark, no logos, no readable signboards, no close-ups of people.\n```\n")
        n += 1
open("tools/dunia-aset/ASET-WISATA-FOTO.md", "w", encoding="utf-8").write("\n".join(L) + "\n")
print(n, "grid")
