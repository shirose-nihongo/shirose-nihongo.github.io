"""Hasil render -> aset game: gambar peta (garis tinta tipis), potongan benda depan (occ), dan kisi tabrakan.
python proses.py <folder-render> <akar-repo> [nama peta...]   (tanpa nama = semua peta dibuat ulang)"""
import json
import multiprocessing
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

src, repo, *hanya = sys.argv[1:]
PULAU = ("kebersihan", "kaigo", "makanan", "restoran", "pertanian", "konstruksi", "akomodasi", "peternakan", "perikanan", "mobil", "industri", "kayu", "angkutan", "hutan", "linen", "kereta", "perkapalan", "logistik", "daurulang")
DALAM = ("aula", *("kelas-" + n for n in ("n5", "n4", "n3", "n2", "n1", "jft", "kaiwa", "mensetsu", "kana")))   # bagian dalam sekolah
RUANG = ("bandara", "stasiun", "ramen", "gamecenter", "elektronik", "manga", "maid", "depato", "bioskop", "oleholeh", "dek", "aulakuil", "koban", "sento", "sushi", "bank", "supermarket")   # dalam.py
RUANG += ("rumahwarga", "bunga", "apotek", "roti", "musik", "izakaya", "karaoke", "kantor", "baju", "perpus", "salon", "kedai", "senjata", "istana")   # toko.py
DALAM += RUANG
SALJU = ("kuyaku", "gakuen", "rumahsakit", "pemadam", "kantorpos", "kuyakusho", "fudousan", "tk", "sd", "smp", "sma", "pachinko", "diskotik")   # hanya musim dingin
PETA = {"sendagi": "kerajaan", "ameyoko": "ameyoko", "skytree": "skytree", "harajuku": "harajuku", "tsukiji": "tsukiji", "ikebukuro": "ikebukuro", "odaiba": "odaiba", "yokohama": "yokohama", "fushimi": "fushimi", "kinkakuji": "kinkakuji", "nara": "nara", "dotonbori": "dotonbori", "osakajo": "osakajo", "fuji": "fuji", "miyajima": "miyajima", "kamakura": "kamakura", "taman1": "taman1", "taman2": "taman2", "taman3": "taman3", "taman4": "taman4", "nezu": "nezu", "yushima": "yushima", "ochanomizu": "ochanomizu", "otemachi": "otemachi", "ueno": "ueno", "tokyotower": "tokyotower", "haneda": "haneda", "akihabara": "akihabara", "asakusa": "asakusa", "shibuya": "shibuya", "shinjuku": "shinjuku", "sudou": "sudou", "halaman": "halaman", "kamar": "kamar", "konbini": "konbini", "klinik": "klinik", "kafe": "kafe", "pasar": "desa", "pelabuhan": "pelabuhan", "sekolah": "sekolah", "arena": "arena", **{n: n for n in DALAM + SALJU}, **{f"pulau-{n}": f"pulau-{n}" for n in PULAU}}   # nama render -> id scene
GW, GH = 200, 112
out = os.path.join(repo, "assets/dunia/kyoto")
EMPAT = {m + j: m + j for m in ("semi", "panas", "gugur", "dingin") for j in ("", "-malam")}
VARIAN = {"sendagi": EMPAT, "ameyoko": {"semi": "siang", "semi-malam": "malam"}, "skytree": {"semi": "siang", "semi-malam": "malam"}, "harajuku": {"dingin": "siang", "dingin-malam": "malam"}, "tsukiji": {"semi": "siang", "semi-malam": "malam"}, "ikebukuro": {"semi": "siang", "semi-malam": "malam"}, "odaiba": {"semi": "siang", "semi-malam": "malam"}, "yokohama": {"semi": "siang", "semi-malam": "malam"}, "fushimi": {"semi": "siang", "semi-malam": "malam"}, "kinkakuji": {"semi": "siang", "semi-malam": "malam"}, "nara": {"semi": "siang", "semi-malam": "malam"}, "dotonbori": {"semi": "siang", "semi-malam": "malam"}, "osakajo": {"semi": "siang", "semi-malam": "malam"}, "fuji": {"semi": "siang", "semi-malam": "malam"}, "miyajima": {"semi": "siang", "semi-malam": "malam"}, "kamakura": {"semi": "siang", "semi-malam": "malam"}, "taman1": {"dingin": "siang", "dingin-malam": "malam"}, "taman2": {"dingin": "siang", "dingin-malam": "malam"}, "taman3": {"dingin": "siang", "dingin-malam": "malam"}, "taman4": {"dingin": "siang", "dingin-malam": "malam"}, "nezu": EMPAT, "yushima": EMPAT, "ochanomizu": EMPAT, "otemachi": EMPAT, "ueno": EMPAT, "sudou": EMPAT, "sekolah": EMPAT, "shibuya": EMPAT, "shinjuku": EMPAT, "halaman": EMPAT, **{n: {"semi": "siang", "semi-malam": "malam"} for n in ("kamar", "konbini", "klinik", "kafe", "pasar", "pelabuhan", "tokyotower", "haneda", "akihabara", "asakusa", *DALAM)}, **{n: {"dingin": "siang", "dingin-malam": "malam"} for n in SALJU}, "arena": {"semi-malam": ""}, **{f"pulau-{n}": {"semi": ""} for n in PULAU}}   # render -> akhiran gambar di game
kota = os.path.join(repo, "assets/dunia/sendagi")   # tempat bervarian: satu gambar per suasana + satu set topeng benda depan
js = os.path.join(repo, "js/dunia-kyoto.js")
assert set(hanya) <= set(PETA), set(hanya) - set(PETA)
kerja = {n: s for n, s in PETA.items() if not hanya or n in hanya}
for d in (out, kota):   # kedua folder ini seluruhnya hasil generate
    os.makedirs(d, exist_ok=True)
    for f in os.listdir(d):
        if f.endswith(".webp") and (not hanya or any(re.fullmatch(re.escape(s) + r"(-(\d+|siang|malam|(semi|panas|gugur|dingin)(-malam)?))?(-kecil)?\.webp", f) for s in kerja.values())):
            os.remove(os.path.join(d, f))
grid, occ = {}, {}
if hanya:   # peta lain tetap memakai hasil sebelumnya
    with open(js) as f:
        lama = f.read()
    grid, occ = (json.loads(re.search(p, lama, re.M)[1]) for p in (r"^const KISI = (.*);$", r"^export const DEPAN = (.*);$"))
    grid, occ = ({s: v for s, v in d.items() if s in PETA.values()} for d in (grid, occ))   # peta yang sudah dihapus ikut hilang


def olah(nama):
    scene = kerja[nama]
    baca = lambda j: np.asarray(Image.open(os.path.join(src, f"{nama}-{j}.png")).convert("RGB"))
    ident, bermusim = baca("id")[..., 0].astype(int), nama in VARIAN
    with open(os.path.join(src, nama + ".json")) as f:
        grup = json.load(f)
    H, W = ident.shape
    # garis tinta: beda arah permukaan + beda benda
    if not bermusim:
        warna, normal = baca("warna").astype(float), baca("normal").astype(float)
    else:
        warna, normal = np.zeros((H, W, 3)), np.zeros((H, W, 3))
        for m, jadi in VARIAN[nama].items():
            im, dasar = Image.open(os.path.join(src, f"{nama}-{m}-warna.png")).convert("RGB"), os.path.join(kota, "-".join(filter(None, (scene, jadi))))
            im.save(dasar + ".webp", quality=82, method=6)
            im.resize((1920, 1080), Image.LANCZOS).save(dasar + "-kecil.webp", quality=80, method=6)   # mutu "hemat" di HP
    n = np.asarray(Image.fromarray(normal.astype("u1")).filter(ImageFilter.GaussianBlur(.6)), float)
    beda = sum(np.abs(np.diff(n, axis=a, prepend=n.take([0], a))).max(2) for a in (0, 1))
    pecah = (np.diff(ident, axis=0, prepend=ident[:1]) != 0) | (np.diff(ident, axis=1, prepend=ident[:, :1]) != 0)
    kelas = np.array(["tanah"] + [g[0] for g in grup])
    k = kelas[np.clip(ident, 0, len(grup))]
    datar = np.isin(k, ["tanah", "air"])
    garis = np.clip((beda - 38) / 120, 0, 1) * ~datar * .34 + pecah * (k != "hias") * .4
    garis = np.clip(nd.gaussian_filter(garis, .55), 0, .55)[..., None]
    gambar = np.clip(warna * (1 - garis) + np.array([52, 30, 28]) * garis, 0, 255)
    im = Image.fromarray(gambar.astype("u1"))
    if not bermusim:
        im.save(os.path.join(out, f"{scene}.webp"), quality=84, method=6)
    # potongan benda di depan karakter
    daftar = []
    for i, (kl, x, y, _) in enumerate(grup, 1):
        if kl != "occ":
            continue
        m = ident == i
        if m.sum() < 60:
            continue
        ys, xs = np.where(m)
        x0, x1, y0, y1 = max(0, xs.min() - 1), min(W, xs.max() + 2), max(0, ys.min() - 1), min(H, ys.max() + 2)
        if y1 - y0 < H * .03:   # benda pendek tidak mungkin menutupi badan karakter
            continue
        a = (nd.gaussian_filter(nd.binary_dilation(m[y0:y1, x0:x1]).astype(float), .6) * 255).astype("u1")
        Image.fromarray(np.dstack([gambar[y0:y1, x0:x1].astype("u1"), a])).save(os.path.join(kota if bermusim else out, f"{scene}-{len(daftar)}.webp"), quality=80, method=6)
        daftar.append([round(float(v), 2) for v in (x0 / W * 100, y0 / H * 100, (x1 - x0) / W * 100, (y1 - y0) / H * 100, y)])
    # kisi tabrakan: siluet bangunan & air memblokir; benda depan mengikuti tanah terdekat, lalu alasnya diblokir
    blok = np.isin(k, ["solid", "air"])
    ikut = np.isin(k, ["occ", "hias"])
    idx = nd.distance_transform_edt(ikut, return_distances=False, return_indices=True)
    blok = blok[idx[0], idx[1]]
    Y, X = np.mgrid[0:H, 0:W]
    px, py = X / W * 100, Y / H * 100
    alas = np.zeros_like(blok)
    for kl, x, y, jari in grup:
        if kl != "occ" or not jari:
            continue
        if isinstance(jari, dict) and "poli" in jari:   # perabot dalam ruangan: alas dalam perspektif
            topeng = Image.new("L", (W, H), 0)
            ImageDraw.Draw(topeng).polygon([(a / 100 * W, b / 100 * H) for a, b in jari["poli"]], fill=1)
            alas |= np.asarray(topeng) > 0
        elif isinstance(jari, dict) and "kotak" in jari:   # perabot: alas persegi di belakang garis depannya
            alas |= (np.abs(px - x) < jari["kotak"][0] / 2) & (py < y + .4) & (py > y - jari["kotak"][1])
        elif isinstance(jari, dict):   # gerbang/torii: lorong di antara tiang terbuka
            tx, ty = [t[0] for t in jari["tiang"]], [t[1] for t in jari["tiang"]]
            buka = (px > min(tx)) & (px < max(tx)) & (py > min(ty) - 11) & (py < max(ty) + 3) & (k != "solid")
            blok[buka] = False
            for a, b in jari["tiang"]:
                alas |= ((px - a) / jari["r"][0]) ** 2 + ((py - b) / jari["r"][1]) ** 2 < 1
        else:
            alas |= ((px - x) / jari[0]) ** 2 + ((py - y + jari[1] * .5) / jari[1]) ** 2 < 1
    blok |= alas
    kecil = np.asarray(Image.fromarray((blok * 255).astype("u1")).resize((GW, GH), Image.BOX)) > 110
    if nama in ("ameyoko", "skytree", "harajuku", "tsukiji", "ikebukuro", "odaiba", "yokohama", "fushimi", "kinkakuji", "nara", "dotonbori", "osakajo", "fuji", "miyajima", "kamakura", "taman1", "taman2", "taman3", "taman4", "nezu", "yushima", "ochanomizu", "otemachi", "ueno", "tokyotower", "haneda", "akihabara", "asakusa", "shibuya", "shinjuku", "sudou", "sekolah", "halaman", "kamar", "konbini", "klinik", "kafe", *DALAM, *SALJU):   # tutup kantong yang tak tersambung (belakang kasir, luar dinding)
        if nama == "haneda":   # apron di belakang terminal lebih luas daripada trotoar, tetapi bukan tempat berjalan
            kecil[:int(GH * .6)] = True
        bagian, _ = nd.label(~kecil)
        kecil = bagian != np.bincount(bagian.ravel())[1:].argmax() + 1
    print(scene, len(daftar), "potongan, terblokir", round(kecil.mean() * 100), "%", flush=True)
    return scene, "".join("1" if v else "0" for v in kecil.ravel()), daftar


with multiprocessing.get_context("fork").Pool(int(os.environ.get("PEKERJA", 3))) as kolam:
    for scene, kisi, daftar in kolam.imap_unordered(olah, kerja, 1):
        grid[scene] = kisi
        occ.pop(scene, None)
        if daftar:
            occ[scene] = daftar
with open(js, "w") as f:
    f.write("/* Dibuat otomatis oleh tools/dunia-kyoto/proses.py dari model Blender. JANGAN diedit manual.\n"
            " * KISI: 1 = terhalang. DEPAN: benda yang digambar di atas karakter di belakangnya [x, y, lebar, tinggi, dasar] dalam persen. */\n")
    f.write(f"const W = {GW}, H = {GH};\nconst KISI = {json.dumps(grid)};\n")
    f.write(f"export const DEPAN = {json.dumps(occ, separators=(',', ':'))};\n")
    f.write('export const KISI_KYOTO = Object.fromEntries(Object.entries(KISI).map(([id, d]) => [id, (x, y) =>\n'
            '  d[Math.min(H - 1, Math.max(0, Math.floor(y / 100 * H))) * W + Math.min(W - 1, Math.max(0, Math.floor(x / 100 * W)))] === "1"]));\n')
for d in (out, kota):
    print(d, sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d)) // 1024, "KB")
