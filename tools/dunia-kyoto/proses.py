"""Hasil render -> aset game: gambar peta (garis tinta tipis), potongan benda depan (occ), dan kisi tabrakan.
python proses.py <folder-render> <akar-repo>"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

src, repo = sys.argv[1:3]
PULAU = ("kebersihan", "kaigo", "makanan", "restoran", "pertanian", "konstruksi", "akomodasi", "peternakan", "perikanan", "mobil", "industri", "kayu", "angkutan", "hutan", "linen", "kereta", "perkapalan", "logistik", "daurulang", "penerbangan")
PETA = {"sendagi": "kerajaan", "ueno": "ueno", "sudou": "sudou", "halaman": "halaman", "kamar": "kamar", "konbini": "konbini", "klinik": "klinik", "kafe": "kafe", "pasar": "desa", "pelabuhan": "pelabuhan", "sekolah": "sekolah", "arena": "arena", **{f"pulau-{n}": f"pulau-{n}" for n in PULAU}}   # nama render -> id scene
GW, GH = 200, 112
out = os.path.join(repo, "assets/dunia/kyoto")
os.makedirs(out, exist_ok=True)
for f in os.listdir(out):   # folder ini seluruhnya hasil generate
    if f.endswith(".webp"):
        os.remove(os.path.join(out, f))
EMPAT = {m + j: m + j for m in ("semi", "panas", "gugur", "dingin") for j in ("", "-malam")}
VARIAN = {"sendagi": EMPAT, "ueno": EMPAT, "sudou": EMPAT, "sekolah": EMPAT, "halaman": EMPAT, **{n: {"semi": "siang", "semi-malam": "malam"} for n in ("kamar", "konbini", "klinik", "kafe", "pasar", "pelabuhan")}, "arena": {"semi-malam": ""}, **{f"pulau-{n}": {"semi": ""} for n in PULAU}}   # render -> akhiran gambar di game
kota = os.path.join(repo, "assets/dunia/sendagi")   # tempat bervarian: satu gambar per suasana + satu set topeng benda depan
os.makedirs(kota, exist_ok=True)
for f in os.listdir(kota):
    if f.endswith(".webp"):
        os.remove(os.path.join(kota, f))
grid, occ = {}, {}
for nama, scene in PETA.items():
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
            Image.open(os.path.join(src, f"{nama}-{m}-warna.png")).convert("RGB").save(os.path.join(kota, "-".join(filter(None, (scene, jadi))) + ".webp"), quality=82, method=6)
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
    occ[scene] = daftar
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
        if isinstance(jari, dict) and "kotak" in jari:   # perabot: alas persegi di belakang garis depannya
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
    if nama in ("ueno", "sudou", "sekolah", "halaman", "kamar", "konbini", "klinik", "kafe"):   # tutup kantong yang tak tersambung (belakang kasir, luar dinding)
        bagian, _ = nd.label(~kecil)
        kecil = bagian != np.bincount(bagian.ravel())[1:].argmax() + 1
    grid[scene] = "".join("1" if v else "0" for v in kecil.ravel())
    print(scene, len(daftar), "potongan, terblokir", round(kecil.mean() * 100), "%")
with open(os.path.join(repo, "js/dunia-kyoto.js"), "w") as f:
    f.write("/* Dibuat otomatis oleh tools/dunia-kyoto/proses.py dari model Blender. JANGAN diedit manual.\n"
            " * KISI: 1 = terhalang. DEPAN: benda yang digambar di atas karakter di belakangnya [x, y, lebar, tinggi, dasar] dalam persen. */\n")
    f.write(f"const W = {GW}, H = {GH};\nconst KISI = {json.dumps(grid)};\n")
    f.write(f"export const DEPAN = {json.dumps(occ, separators=(',', ':'))};\n")
    f.write('export const KISI_KYOTO = Object.fromEntries(Object.entries(KISI).map(([id, d]) => [id, (x, y) =>\n'
            '  d[Math.min(H - 1, Math.max(0, Math.floor(y / 100 * H))) * W + Math.min(W - 1, Math.max(0, Math.floor(x / 100 * W)))] === "1"]));\n')
for d in (out, kota):
    print(d, sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d)) // 1024, "KB")
