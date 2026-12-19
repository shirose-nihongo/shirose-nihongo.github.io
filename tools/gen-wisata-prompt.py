"""Buat tools/dunia-aset/ASET-WISATA-FOTO.md: prompt siap-tempel per tempat wisata dari data/wisata.json."""
import json
d = json.load(open("data/wisata.json", encoding="utf-8"))
CUE = {
 "kuil": "Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky.",
 "alam": "Show the natural landscape as the main subject, wide scenic view, rich natural colors.",
 "kota": "Show the streets and buildings of the area, lively but not crowded, clear sense of place.",
 "kastel": "Show the whole castle, its stone walls and tiered roofs, framed by trees or moat, clear sky.",
 "onsen": "Show the hot-spring town or bath area, soft rising steam, warm lantern light, traditional wooden buildings.",
 "kuliner": "Show the signature local food or the food street, appetizing close-medium shot, warm light, steam.",
 "festival": "Show the festival atmosphere: lanterns, floats or dancers, evening glow, joyful mood.",
 "budaya": "Show the cultural or historic site, respectful composition, soft natural light.",
 "hiburan": "Show the attraction's recognizable main feature, bright cheerful daylight.",
}
T = ("Photorealistic travel photograph of {en}, Japan ({jp}). {cue} Natural daylight, wide 3:2 landscape composition, "
     "vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. "
     "No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.")
L = ["# Foto tempat wisata (opsional) — render di Gemini\n",
     "Peta Jepang memakai data peta nyata, jadi Gemini hanya dipakai untuk **foto tiap tempat** yang tampil di kartu info.\n",
     "Cara pakai: tempel prompt per tempat ke Gemini (rasio **3:2**), simpan hasilnya sebagai `assets/wisata/<id>.webp` (lebar 1200 px cukup), lalu push atau kirim ke saya. Kalau file belum ada, kartu tetap jalan tanpa foto.\n",
     "Catatan: Gemini bisa salah detail bentuk tempat nyata (jumlah gerbang, bentuk atap). Cek hasilnya; untuk akurasi terbaik pakai foto sendiri atau foto berlisensi bebas. Render 3–4 varian dan pilih yang paling mirip aslinya.\n",
     "## Templat umum\n", "```\n" + T + "\n```\n", "## Petunjuk per kategori (`{cue}`)\n"]
L += [f"- **{k}**: {v}" for k, v in CUE.items()]
L.append("\n## Prompt siap tempel (62 tempat)\n")
n = 0
for w in d["wilayah"]:
    L.append(f"### {w['nama']} ({w['jp']})\n")
    for s in w["spot"]:
        p = T.format(en=s["cari"], jp=s["jp"], cue=CUE[s["kat"]])
        L.append(f"**`{s['id']}.webp`** — {s['nama']}\n```\n{p}\n```\n"); n += 1
open("tools/dunia-aset/ASET-WISATA-FOTO.md", "w", encoding="utf-8").write("\n".join(L) + "\n")
print(n, "prompt")
