"""Latar selfie: bangunan terkenal dipotret dari tanah, lensa lebar seperti kamera depan HP (model yang sama dengan petanya).

    python3 tools/dunia-kyoto/selfie.py assets/dunia/selfie tokyotower [sampel] [skala]
"""
import math
import os
import sys

os.environ.setdefault("MUSIM", "semi")   # satu foto per tempat: siang musim semi

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image

import akihabara
import haneda
import pelabuhan
import peta
import rakit as r
import tokyotower


def bandara():
    """Haneda tanpa bus, pohon pot, dan lampu yang berdiri tepat di antara kamera dan pintu terminal"""
    asli = haneda.bus_bandara, pelabuhan.pohon_pot, pelabuhan.lampu
    kosong = lambda f, kiri=30, kanan=70: lambda x, *a, **k: None if kiri < x < kanan else f(x, *a, **k)
    haneda.bus_bandara, pelabuhan.pohon_pot, pelabuhan.lampu = map(kosong, asli)
    haneda.haneda()


# tempat: (pembangun peta, x, y kaki bangunan (persen peta), jarak kamera, tinggi kamera, tinggi titik yang dibidik, sudut pandang tegak°)
TEMPAT = {
    "tokyotower": (tokyotower.tokyotower, 50, 69, 50, 3.5, 17, 70),
    "haneda": (bandara, 50, 66, 37, 3.4, 6.5, 80),
    "akihabara": (akihabara.akihabara, 19, 56, 38, 3.2, 7.5, 66),
    "shibuya": (peta.shibuya, 47, 40, 42, 3.5, 9, 66),
}


def potret(nama, folder, sampel=64, skala=1.0):
    bangun, x, y, jarak, tinggi, bidik, sudut = TEMPAT[nama]
    r.siap()
    bangun()
    r.bahan("alas", "#8d8b90")
    alas = r.G(50, 50, kelas="lantai", z=-2.3)   # tanah cadangan: kamera rendah melihat melewati tepi peta
    alas.kotak("alas", 0, 0, -.1, 900, 900, .1)
    alas.selesai()
    sc = bpy.context.scene
    sc.render.engine, sc.cycles.device, sc.cycles.max_bounces = "CYCLES", "CPU", 5
    sc.render.resolution_x, sc.render.resolution_y = int(1080 * skala), int(1350 * skala)
    tx, ty = r.dunia(x, y, 0)
    cam = bpy.data.objects.new("kamera", bpy.data.cameras.new("kamera"))
    cam.data.sensor_fit, cam.data.angle_y, cam.data.clip_end = "VERTICAL", math.radians(sudut), 900
    cam.location = (tx, ty - jarak, tinggi)
    cam.rotation_euler = Vector((0, jarak, bidik - tinggi)).to_track_quat("-Z", "Y").to_euler()
    langit, kuat, (daya, warna, lebar, miring, arah) = r.SUASANA[r.MUSIM][False]
    sun = bpy.data.objects.new("surya", bpy.data.lights.new("surya", "SUN"))
    sun.data.energy, sun.data.color, sun.data.angle = daya, warna, lebar
    sun.rotation_euler = (math.radians(miring) * .8, math.radians(arah), 0)
    for o in (cam, sun):
        sc.collection.objects.link(o)
    sc.camera = cam
    w = bpy.data.worlds.new("langit")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = r.lin(langit)
    w.node_tree.nodes["Background"].inputs[1].default_value = kuat
    sc.world = w
    sc.view_settings.view_transform = "Standard"
    sc.render.film_transparent = True   # langit digambar sendiri di bawah, supaya biru dan tidak pucat
    sc.render.image_settings.file_format, sc.render.image_settings.color_depth = "OPEN_EXR", "16"
    sc.render.image_settings.color_mode = "RGBA"
    exr = os.path.join(folder, nama + ".exr")
    r._simpan(exr, sampel, True)
    im = bpy.data.images.load(exr)
    lb, tg = im.size
    a = np.empty(lb * tg * 4, "f4")
    im.pixels.foreach_get(a)
    a = a.reshape(tg, lb, 4)[::-1]
    os.remove(exr)
    pajanan, jenuh = r.GRADASI[r.MUSIM][0][:2]
    alfa = np.clip(a[..., 3:], 0, 1)
    c = r._aces(a[..., :3] / np.maximum(alfa, 1e-4) * pajanan)
    abu = c @ np.array([.2126, .7152, .0722])
    c = np.clip(abu[..., None] + (c - abu[..., None]) * jenuh, 0, 1)
    srgb = np.where(c <= .0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - .055)
    t = np.linspace(0, 1, tg)[:, None, None]
    biru = np.array([.36, .62, .94]) * (1 - t) + np.array([.86, .93, 1.0]) * t
    out = srgb * alfa + biru * (1 - alfa)
    Image.fromarray((out * 255 + .5).astype("u1"), "RGB").save(os.path.join(folder, nama + ".webp"), quality=86, method=6)


if __name__ == "__main__":
    keluar, nama = os.path.abspath(sys.argv[1]), sys.argv[2]
    os.makedirs(keluar, exist_ok=True)
    potret(nama, keluar, int(sys.argv[3]) if len(sys.argv) > 3 else 64, float(sys.argv[4]) if len(sys.argv) > 4 else 1.0)
