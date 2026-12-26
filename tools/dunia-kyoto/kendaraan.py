"""Kendaraan yang bergerak di peta Dunia.
python kendaraan.py gambar <keluar> <sampel>          = gambar kendaraan transparan (bayangan ikut), siang & malam (MUSIM=semi, MALAM=0/1)
python kendaraan.py potong <keluar>                   = potong hasilnya jadi webp + js/dunia-kendaraan-gambar.js
python kendaraan.py kosong <keluar> <peta> <sampel>   = potongan jalan tanpa kendaraan parkir untuk satu MUSIM/MALAM (pakai env seperti peta.py) -> <keluar>/<peta>-<suasana>-kosong-<n>.png
Kamera dan cahayanya sama dengan peta, jadi hasilnya menyatu."""
import json
import os
import sys

import bpy
import numpy as np
from PIL import Image

import haneda
import rakit as r
import sendagi as kota

SKALA = .8   # sama tajam dengan gambar peta (3072 px)
# kotak jalan [kiri, atas, lebar, tinggi] dalam persen gambar yang kendaraannya dihilangkan (sudah tidak ada di modelnya)
KOSONG = {
    "sendagi": [(12.5, 53, 16, 14), (79, 48, 7, 7), (65, 55, 7, 5)],
    "shibuya": [(0, 57, 17, 11), (24, 55.5, 8, 8), (70.5, 57, 8, 7)],
    "shinjuku": [(9, 60.5, 17.5, 11.5), (28, 65.5, 8, 8), (62, 65.5, 8, 8), (80.5, 64, 8.5, 8), (89, 66, 8, 8)],
    "akihabara": [(60, 85.5, 13, 14.5), (28.5, 95, 12, 5), (80.5, 95, 12, 5)],
    "asakusa": [(70, 86, 13, 14), (24, 95, 14, 5)],
    "tokyotower": [(64, 86, 13, 14), (82.5, 95, 13, 5), (11, 18.5, 5, 7.5), (26.5, 18.5, 8, 7.5), (89, 18.5, 7, 7.5), (76, 20, 5, 5.5)],
    "bandara": [(35.5, 32, 31, 18)],
    "haneda": [(14, 85.5, 13, 13.5), (25, 4.5, 19.5, 15.5), (59.5, 1, 25, 18)],
}
# nama -> (cara menggambar, tempat x, y dalam persen, lebar & tinggi potongan dalam persen gambar)
MODEL = {
    **{f"mobil-{w}-{a}": ((lambda w=w, y=y: kota.mobil(50, 60, w, y, .8)), 50, 60) for w in ("tomat", "biru", "nasi", "kuningcat") for a, y in (("e", 0), ("w", 180), ("s", 90), ("n", -90))},
    **{f"bus-{a}": ((lambda y=y: kota.bus(50, 60, .8, y)), 50, 60) for a, y in (("e", 0), ("w", 180))},
    "jet-e": ((lambda: haneda.jet(50, 60, 0, .85, "tomat", 0, 0, "SHIROSE AIR")), 50, 60),
    "jet-naik-e": ((lambda: haneda.jet(50, 60, 0, .85, "tomat", 6, 9, "SHIROSE AIR")), 50, 60),
    "jet2-e": ((lambda: haneda.jet(50, 60, 0, .8, "hijautoko")), 50, 60),
}


def bersih():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    r.GRUP.clear()
    r.LAMPU.clear()


def gambar(keluar, sampel):
    os.makedirs(keluar, exist_ok=True)
    asli = r._simpan
    for nama, (buat, x, y) in MODEL.items():
        if os.path.exists(os.path.join(keluar, f"{nama}-{r.MUSIM}" + ("-malam" if r.MALAM else "") + ".exr")):
            continue
        bersih()
        r.siap(), kota.bahan_kota()
        r.bahan("kacagelap", "#2c4358", .12, .04), r.bahan("sayap", "#cdd4da", .45, .04)
        buat()
        if "naik" not in nama:   # di udara: bayangannya tidak ikut
            px, py = r.dunia(x, y, 0)
            bpy.ops.mesh.primitive_plane_add(size=90, location=(px, py, 0))
            bpy.context.object.is_shadow_catcher = True

        def simpan(berkas, s, denoise):
            sc = bpy.context.scene
            sc.render.film_transparent = True
            sc.render.image_settings.color_mode = "RGBA"
            sc.render.use_border = sc.render.use_crop_to_border = True
            sc.render.border_min_x, sc.render.border_max_x = .5 - .16, .5 + .16
            sc.render.border_min_y, sc.render.border_max_y = .4 - .2, .4 + .24
            asli(berkas, s, denoise)

        r._simpan, warnai, r.warnai = simpan, r.warnai, lambda *a: None
        r.render(keluar, nama, sampel, SKALA, langit="#ffd9bd", surya=3.4)
        r._simpan, r.warnai = asli, warnai


def potong(keluar):
    """EXR kedua suasana -> webp terpotong + js/dunia-kendaraan-gambar.js {nama: [lebar %, tinggi %, geser x %, geser y % dari titik roda ke pojok kiri atas]}"""
    akar, data = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."), {}
    ke = os.path.join(akar, "assets/dunia/kendaraan")
    os.makedirs(ke, exist_ok=True)
    for nama, (_, x, y) in MODEL.items():
        kotak = None
        for malam in (0, 1):
            b = f"{nama}-semi" + ("-malam" if malam else "")
            r.warnai(keluar, b, "semi", malam)
            im = bpy.data.images.load(os.path.join(keluar, b + ".exr"))
            w, h = im.size
            a = np.empty(w * h * 4, "f4")
            im.pixels.foreach_get(a)
            a = np.clip(a.reshape(h, w, 4)[::-1, :, 3], 0, 1)
            if kotak is None:
                yy, xx = np.where(a > .04)
                kotak = max(0, xx.min() - 1), max(0, yy.min() - 1), min(w, xx.max() + 2), min(h, yy.max() + 2)
            q = Image.open(os.path.join(keluar, b + "-warna.png")).convert("RGB")
            q.putalpha(Image.fromarray((a * 255).astype("u1")))
            q.crop(kotak).save(os.path.join(ke, f"{nama}-{'malam' if malam else 'siang'}.webp"), quality=86, method=6)
        W, H = r.RW * SKALA, r.RH * SKALA
        kiri, atas = 34 + kotak[0] / W * 100, 36 + kotak[1] / H * 100   # pojok potongan render = (34%, 36%)
        data[nama] = [round(v, 2) for v in ((kotak[2] - kotak[0]) / W * 100, (kotak[3] - kotak[1]) / H * 100, kiri - x, atas - y)]
    with open(os.path.join(akar, "js/dunia-kendaraan-gambar.js"), "w", encoding="utf-8") as f:
        f.write("/* DIBUAT OTOMATIS oleh tools/dunia-kyoto/kendaraan.py potong: [lebar, tinggi, geser x, geser y] dalam persen peta */\nexport const UKURAN = " + json.dumps(data) + ";\n")


def kosong(keluar, peta, sampel):
    import peta as P
    r.siap()
    P.PETA_FUNGSI[peta]()
    asli = r._simpan

    def simpan(berkas, s, denoise):
        sc = bpy.context.scene
        for n, (x, y, w, h) in enumerate(KOSONG[peta]):
            sc.render.use_border = sc.render.use_crop_to_border = True
            sc.render.border_min_x, sc.render.border_max_x = x / 100, min(1, (x + w) / 100)
            sc.render.border_min_y, sc.render.border_max_y = max(0, 1 - (y + h) / 100), 1 - y / 100
            asli(berkas[:-4] + f"-kosong-{n}.exr", s, denoise)
    warnai = r.warnai
    r._simpan, r.warnai = simpan, lambda *a: None
    r.render(keluar, peta, sampel, .8 if peta == "bandara" else 1, **P.CAHAYA(peta))
    suasana = f"{r.MUSIM}" + ("-malam" if r.MALAM else "")
    buram = r._buram   # lebar pendar dihitung dari lebar peta utuh, bukan potongannya
    r._buram = lambda x, q: buram(x, q * r.RW / x.shape[1])
    for n in range(len(KOSONG[peta])):
        warnai(keluar, f"{peta}-{suasana}-kosong-{n}", r.MUSIM, r.MALAM)


if __name__ == "__main__":
    mode, keluar = sys.argv[1], os.path.abspath(sys.argv[2])
    if mode == "gambar":
        gambar(keluar, int(sys.argv[3]))
    elif mode == "potong":
        potong(keluar)
    else:
        kosong(keluar, sys.argv[3], int(sys.argv[4]))
