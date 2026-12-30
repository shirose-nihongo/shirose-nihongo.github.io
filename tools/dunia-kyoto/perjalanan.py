"""Video perjalanan: di dalam kereta / bus, kota bersalju lewat di luar jendela (kamera menghadap depan, jadi kiri dan kanan sama-sama berjalan).
python perjalanan.py <keluar> <kereta|bus> <siang|malam> [bingkai_awal bingkai_akhir] [skala] [sampel]
Gambar luar berulang tiap PERIODE meter, jadi BINGKAI gambar = satu putaran tanpa sambungan. Rangkai dengan ffmpeg (lihat rangkai() di bawah):
python perjalanan.py <keluar> rangkai <kereta|bus> <siang|malam>"""
import math
import os
import random
import subprocess
import sys

BINGKAI, FPS, PERIODE = 48, 24, 36.0


def rangkai(folder, moda, waktu):
    ke = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/dunia/perjalanan")
    os.makedirs(ke, exist_ok=True)
    pola = os.path.join(folder, f"{moda}-{waktu}-%03d.png")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", pola, "-c:v", "libx264", "-preset", "slow", "-crf", "25",
                    "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", os.path.join(ke, f"{moda}-{waktu}.mp4")], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pola % 1, "-c:v", "libwebp", "-quality", "80", os.path.join(ke, f"{moda}-{waktu}.webp")], check=True)


if len(sys.argv) > 2 and sys.argv[2] == "rangkai":
    rangkai(os.path.abspath(sys.argv[1]), sys.argv[3], sys.argv[4])
    sys.exit()

import bpy
import bmesh   # hanya tersedia sesudah bpy diimpor
from mathutils import Vector

FOLDER, MODA, WAKTU = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3]
AWAL, AKHIR = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1, BINGKAI)
SKALA = float(sys.argv[6]) if len(sys.argv) > 6 else 1.0
SAMPEL = int(sys.argv[7]) if len(sys.argv) > 7 else 24
MALAM = WAKTU == "malam"
acak = random.Random(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene
_bahan = {}


def lin(h):
    f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return (*(f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)), 1)


def bahan(warna, kasar=.6, logam=0.0, nyala=0.0, warna_nyala=None):
    k = (warna, kasar, logam, nyala, warna_nyala)
    if k not in _bahan:
        m = bpy.data.materials.new(f"b{len(_bahan)}")
        m.use_nodes = True
        p = m.node_tree.nodes["Principled BSDF"]
        p.inputs["Base Color"].default_value = lin(warna)
        p.inputs["Roughness"].default_value = kasar
        p.inputs["Metallic"].default_value = logam
        if nyala:
            p.inputs["Emission Color"].default_value = lin(warna_nyala or warna)
            p.inputs["Emission Strength"].default_value = nyala
        _bahan[k] = m
    return _bahan[k]


def kotak(x, y, z, dx, dy, dz, m, induk=None, bevel=0.0):
    """x, y = tengah; z = dasar"""
    def buat(bm):
        bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=(dx, dy, dz), verts=bm.verts)
        if bevel:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(dx, dy, dz) * .45), segments=3, profile=.5, affect="EDGES")
        return m
    return _objek(("x", round(dx, 3), round(dy, 3), round(dz, 3), bevel, m.name), buat, (x, y, z + dz / 2), induk=induk)


_mesh = {}


def _objek(kunci, buat, lokasi, rot=(0, 0, 0), skala=(1, 1, 1), induk=None):
    """satu mesh per bentuk + bahan, objeknya hanya instans (bpy.ops untuk tiap benda terlalu lambat)"""
    if kunci not in _mesh:
        bm = bmesh.new()
        m = buat(bm)
        d = bpy.data.meshes.new("m")
        bm.to_mesh(d)
        bm.free()
        d.materials.append(m)
        for p in d.polygons:
            p.use_smooth = True
        d.set_sharp_from_angle(angle=math.radians(40))
        _mesh[kunci] = d
    o = bpy.data.objects.new("o", _mesh[kunci])
    o.location, o.rotation_euler, o.scale = lokasi, rot, skala
    SC.collection.objects.link(o)
    if induk:
        o.parent = induk
    return o


def kerucut(x, y, z, r1, r2, t, m, induk=None, n=14, rot=(0, 0, 0)):
    def buat(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r1, radius2=r2, depth=t)
        return m
    return _objek(("k", r1, r2, t, n, m.name), buat, (x, y, z), rot, induk=induk)


def batang(a, b_, r, m, induk=None, n=10):
    a, b_ = Vector(a), Vector(b_)
    d = b_ - a
    return kerucut(*((a + b_) / 2), r, r, round(d.length, 4), m, induk, n, d.to_track_quat("Z", "Y").to_euler())


def bola(x, y, z, r, m, induk=None, s=(1, 1, 1)):
    def buat(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
        return m
    return _objek(("b", m.name), buat, (x, y, z), skala=(r * s[0], r * s[1], r * s[2]), induk=induk)


def cincin(x, y, z, r, tebal, m, rx=math.pi / 2, induk=None):
    def buat(bm):
        n, q = 20, 6
        v = [[bm.verts.new(((r + tebal * math.cos(j * 2 * math.pi / q)) * math.cos(i * 2 * math.pi / n), (r + tebal * math.cos(j * 2 * math.pi / q)) * math.sin(i * 2 * math.pi / n),
                            tebal * math.sin(j * 2 * math.pi / q))) for j in range(q)] for i in range(n)]
        for i in range(n):
            for j in range(q):
                bm.faces.new((v[i][j], v[(i + 1) % n][j], v[(i + 1) % n][(j + 1) % q], v[i][(j + 1) % q]))
        return m
    return _objek(("c", r, tebal, m.name), buat, (x, y, z), (rx, 0, 0), induk=induk)


def tulis(teks, x, y, z, ukuran, m, rz=0.0, induk=None):
    c = bpy.data.curves.new("t", "FONT")
    c.body, c.size, c.align_x, c.align_y = teks, ukuran, "CENTER", "CENTER"
    for f in ("/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf", "/usr/share/fonts/truetype/fonts-japanese-gothic.ttf"):
        if os.path.exists(f):
            c.font = bpy.data.fonts.load(f)
            break
    o = bpy.data.objects.new("t", c)
    o.location, o.rotation_euler = (x, y, z), (math.pi / 2, 0, rz)
    SC.collection.objects.link(o)
    o.data.materials.append(m)
    if induk:
        o.parent = induk
    return o


def lampu_area(x, y, z, daya, ukuran, warna="#fff1dc", rot=(0, 0, 0)):
    d = bpy.data.lights.new("a", "AREA")
    d.energy, d.size, d.color = daya, ukuran, lin(warna)[:3]
    o = bpy.data.objects.new("a", d)
    o.location, o.rotation_euler = (x, y, z), rot
    SC.collection.objects.link(o)
    return o


# ------------------------------------------------------------ luar: kota bersalju, berulang tiap PERIODE
LUAR = bpy.data.objects.new("luar", None)
SC.collection.objects.link(LUAR)
ASPAL, SALJU = "#4a4a5c", "#e8edf8"
DINDING = ("#e9a7a0", "#f3d9a4", "#9fc4d8", "#c9b7e0", "#a9d3b4", "#f0ece2", "#d98a5f", "#8ea0c4")
TENDA = ("#d8433e", "#2e8f6a", "#2f67a8", "#e8952f", "#8a4fb0")
PAPAN = ("ラーメン", "本屋", "喫茶", "薬局", "寿司", "花屋", "文具", "パン屋", "服屋", "カラオケ")


def bangunan(x, y, lebar, dalam, tinggi, sisi):
    """sisi = -1 kiri / +1 kanan; muka menghadap jalan"""
    w = bahan(acak.choice(DINDING), .8)
    kotak(x, y, 0, dalam, lebar, tinggi, w, LUAR, .08)
    kotak(x, y, tinggi, dalam + .3, lebar + .3, .35, bahan("#e6e9f2", .9), LUAR, .1)   # salju di atap
    muka = x - sisi * dalam / 2
    kaca = bahan("#ffd98a", .3, nyala=3.0) if MALAM else bahan("#6f93b8", .12, .2)
    gelap = bahan("#33405c", .2) if MALAM else kaca
    n = max(1, int((lebar - 1) / 1.7))
    for lt in range(int((tinggi - 3.2) / 2.2)):
        for k in range(n):
            yy = y - lebar / 2 + (k + .5) * lebar / n
            kotak(muka - sisi * .04, yy, 3.6 + lt * 2.2, .08, lebar / n * .62, 1.2, kaca if acak.random() < .7 else gelap, LUAR)
    kotak(muka - sisi * .05, y, .3, .1, lebar * .82, 2.0, bahan("#ffe2ab", .4, nyala=2.4) if MALAM else bahan("#b9d4e4", .15), LUAR)
    t = bahan(acak.choice(TENDA), .7)
    kotak(muka - sisi * .55, y, 2.45, 1.1, lebar * .9, .18, t, LUAR, .05)
    kotak(muka - sisi * .55, y, 2.62, 1.0, lebar * .86, .12, bahan(SALJU, .95), LUAR, .05)
    teks = acak.choice(PAPAN)
    kotak(muka - sisi * .12, y, 2.75, .12, min(lebar * .7, len(teks) * .75 + .6), .75, bahan("#fff6e4", .6, nyala=1.4 if MALAM else 0), LUAR)
    tulis(teks, muka - sisi * .2, y, 3.12, .55, bahan("#3b2420", .8), -sisi * math.pi / 2, LUAR)


def pohon(x, y, natal=False):
    batang((x, y, 0), (x, y, 1.6), .16, bahan("#6d4a36", .9), LUAR, 8)
    if natal:
        hijau = bahan("#2f7d4f", .8)
        for i, (r, z) in enumerate(((1.25, 1.5), (1.0, 2.3), (.72, 3.05))):
            kerucut(x, y, z + .4, r, 0, 1.3, hijau, LUAR, 16)
            for k in range(9):
                a = k * 2.4 + i
                bola(x + math.cos(a) * r * .72, y + math.sin(a) * r * .72, z + .12, .09, bahan(("#ffd34a", "#ff5a6a", "#6fc4ff")[k % 3], .3, nyala=4 if MALAM else .6), LUAR)
        bola(x, y, 4.2, .2, bahan("#ffd34a", .2, nyala=5 if MALAM else 1), LUAR)
    else:
        for k in range(5):
            bola(x + acak.uniform(-.5, .5), y + acak.uniform(-.5, .5), 2.2 + acak.uniform(0, 1.2), acak.uniform(.55, .9), bahan("#8fa6a0" if k < 3 else SALJU, .95), LUAR)


def tiang_lampu(x, y, sisi):
    besi = bahan("#3d4256", .4, .6)
    batang((x, y, 0), (x, y, 4.6), .09, besi, LUAR, 8)
    batang((x, y, 4.6), (x - sisi * .9, y, 4.8), .06, besi, LUAR, 8)
    bola(x - sisi * .95, y, 4.7, .22, bahan("#ffe6b0", .3, nyala=14 if MALAM else .8), LUAR, (1, 1, .7))


def luar(jarak, rel):
    """jarak = jarak muka bangunan dari sumbu; isi satu periode lalu disalin ke periode berikutnya"""
    acak.seed(11)
    isi = []
    for sisi in (-1, 1):
        y = 0.0
        while y < PERIODE - .1:
            lebar = min(acak.uniform(4.2, 7.0), PERIODE - y)
            if PERIODE - y - lebar < 3.5:
                lebar = PERIODE - y
            isi.append(("g", sisi, y + lebar / 2, lebar - .5, acak.uniform(3.6, 8.6), acak.randrange(10 ** 6)))
            y += lebar
    for ulang in range(-1, 4):
        o = ulang * PERIODE
        for _, sisi, yc, lebar, tinggi, benih in isi:
            acak.seed(benih)
            bangunan(sisi * (jarak + 2.5), yc + o, lebar, 5, tinggi, sisi)
            if benih % 3 == 0:   # gedung tinggi di lapis belakang
                bangunan(sisi * (jarak + 12), yc + o + 1, lebar * 1.2, 6, tinggi * 2.1, sisi)
        for i, yy in enumerate(range(0, int(PERIODE), 9)):
            for sisi in (-1, 1):
                acak.seed(yy * 7 + sisi + 3)
                pohon(sisi * (jarak - 1.1), yy + o + (2 if sisi < 0 else 6), natal=i % 2 == 0)
                tiang_lampu(sisi * (jarak - 2.0), yy + o + (7 if sisi < 0 else 1.5), sisi)
        kotak(0, o + PERIODE / 2, -1.3 if rel else -1.0, 2 * jarak + 40, PERIODE, .2, bahan(SALJU, .95), LUAR)
        if rel:
            kotak(0, o + PERIODE / 2, -1.15, 6.4, PERIODE, .1, bahan("#6f6a78", .95), LUAR)
            for sx in (-2.3, -.9, .9, 2.3):
                kotak(sx, o + PERIODE / 2, -.98, .1, PERIODE, .14, bahan("#b9bfcc", .3, .9), LUAR)
            for k in range(int(PERIODE / .9)):
                kotak(0, o + k * .9, -1.07, 5.6, .3, .08, bahan("#4c3a30", .9), LUAR)
        else:
            kotak(0, o + PERIODE / 2, -.82, 9.0, PERIODE, .06, bahan(ASPAL, .9), LUAR)
            for k in range(int(PERIODE / 4.5)):
                kotak(0, o + k * 4.5 + 1, -.76, .16, 2.2, .02, bahan("#f2f2f2", .8), LUAR)
            for sisi in (-1, 1):
                kotak(sisi * 5.6, o + PERIODE / 2, -.82, 2.0, PERIODE, .2, bahan("#b9aeb0", .9), LUAR, .05)


# ------------------------------------------------------------ dalam kendaraan (kamera di y = 0 menghadap +y, lantai di z = 0)
NPC = os.environ.get("NPC", "")   # folder .glb hasil npc-duduk.mjs: penumpang = warga Dunia yang asli


def npc(nama, x, y, z, hadap, skala=.0041, topi=False):
    """warga dari npc-duduk.mjs. hadap: derajat; 0 = menghadap kamera, 90 = ke kanan, -90 = ke kiri, 180 = ke depan kendaraan"""
    lama = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(NPC, nama + ".glb"))
    baru = [o for o in bpy.data.objects if o not in lama]
    w = bpy.data.objects.new(nama, None)
    SC.collection.objects.link(w)
    for o in baru:
        if o.parent is None:
            o.parent = w
        if o.type == "MESH":
            for sl in o.material_slots:
                if sl.material and sl.material.use_nodes:
                    for n in sl.material.node_tree.nodes:
                        if n.type == "BSDF_PRINCIPLED":
                            n.inputs["Roughness"].default_value = .75
                            n.inputs["Metallic"].default_value = 0
    w.location, w.scale = (x, y, z), (skala,) * 3
    w.rotation_euler = (0, 0, math.radians(hadap))
    if topi:   # topi Natal di atas kepala (tinggi model 445)
        t = z + 392 * skala
        kerucut(x, y, t + .17, .21, 0, .4, bahan("#d8333a", .8), rot=(0, .28, 0))
        cincin(x, y, t, .21, .055, bahan("#f7f7fb", .95), 0)
        bola(x + .07, y, t + .38, .07, bahan("#f7f7fb", .95))
    if nama.endswith("-hp"):   # ponsel di tangan
        a = math.radians(hadap)
        lx, ly, lz = 1 * skala, -66 * skala, 172 * skala
        kotak(x + lx * math.cos(a) - ly * math.sin(a), y + lx * math.sin(a) + ly * math.cos(a), z + lz - .02, .11, .02, .16, bahan("#20242f", .3), rot=a) if "rot" in kotak.__code__.co_varnames else None


def rangkaian(x, sisi, y0, y1, bawah, atas, rangka, kaca_tiap):
    """dinding samping berjendela: bawah jendela, tiang antar jendela, atas jendela"""
    kotak(x, (y0 + y1) / 2, 0, .12, y1 - y0, bawah, rangka)
    kotak(x, (y0 + y1) / 2, atas, .12, y1 - y0, .5, rangka)
    y = y0
    while y <= y1:
        kotak(x - sisi * .02, y, bawah, .14, .16, atas - bawah, rangka, bevel=.04)
        y += kaca_tiap


def kereta():
    luar(8.5, True)
    lantai, dinding, logam = bahan("#8d7f78", .55), bahan("#dfe3ea", .45), bahan("#c9ced8", .25, .9)
    hijau, kursi = bahan("#7cb83e", .6), bahan("#2f7a52", .85)
    kotak(0, 7, -.1, 3.2, 18, .1, lantai)
    kotak(0, 7, -.099, .9, 18, .001, bahan("#a5968c", .5))
    for sisi in (-1, 1):
        x = sisi * 1.55
        rangkaian(x, sisi, -1, 15, .95, 2.15, dinding, 1.9)
        kotak(x - sisi * .08, 7, 2.2, .06, 16, .1, hijau)
        for y0 in (1.0, 6.6):
            kotak(x - sisi * .38, y0 + 1.9, .42, .62, 3.8, .16, kursi, bevel=.07)
            kotak(x - sisi * .1, y0 + 1.9, .55, .16, 3.8, .55, kursi, bevel=.07)
            kotak(x - sisi * .28, y0 + 1.9, .05, .3, 3.7, .36, dinding, bevel=.03)
            for yy in (y0, y0 + 3.8):
                batang((x - sisi * .7, yy, 0), (x - sisi * .7, yy, 2.6), .028, logam)
                batang((x - sisi * .7, yy, 1.05), (x - sisi * .06, yy, 1.05), .022, logam)
        batang((x - sisi * .72, -1, 2.18), (x - sisi * .72, 15, 2.18), .025, logam)   # rak bagasi & pegangan
        batang((x - sisi * .45, -1, 2.0), (x - sisi * .45, 15, 2.0), .02, logam)
        for k in range(24):
            y = .6 + k * .55
            batang((x - sisi * .72, y, 2.18), (x - sisi * .72, y, 1.9), .008, bahan("#5a5f6e", .8), n=6)
            cincin(x - sisi * .72, y, 1.82, .07, .016, bahan("#f4f4f7", .5))
    for n, x, y, topi in (("dewi-duduk", -1.12, 2.75, True), ("joon-duduk", 1.12, 3.0, False), ("kaito-hp", 1.12, 3.95, False), ("mei-duduk", -1.12, 3.75, False), ("laras-duduk", -1.12, 7.4, False),
                          ("hayate-duduk", 1.12, 7.3, False), ("fitri-hp", -1.12, 8.6, False), ("sota-duduk", 1.12, 8.7, True), ("citra-duduk", 1.12, 9.9, False), ("kazuki-hp", -1.12, 9.9, False)):
        npc(n, x, y, .22, 90 if x < 0 else -90, topi=topi)
    npc("ren-tiang", .85 - 66 * .0043, 4.87, 0, 0, .0043)
    npc("rika-tiang2", -.85 + 66 * .0043, 6.67, 0, 0, .0043)
    kotak(0, 7, 2.65, 3.2, 18, .1, dinding)
    for sx in (-.75, .75):
        kotak(sx, 7, 2.6, .22, 16, .05, bahan("#fff8ea", .4, nyala=5.0 if MALAM else 2.2))
    for y in (2, 6, 10):
        lampu_area(0, y, 2.5, 26 if MALAM else 20, 1.2)
    # ujung gerbong: pintu dan papan jurusan
    kotak(-1.1, 15, 0, 1.0, .1, 2.65, dinding), kotak(1.1, 15, 0, 1.0, .1, 2.65, dinding), kotak(0, 15, 2.1, 1.2, .1, .55, dinding)
    kotak(0, 15.02, 0, 1.2, .04, 1.1, bahan("#b8bfcc", .3, .5))
    for sx in (-.6, .6, 0):
        kotak(sx, 14.98, 1.1, .06, .08, 1.0, logam)
    kotak(0, 9.2, 2.3, 1.5, .08, .34, bahan("#10151f", .3))
    tulis("まもなく到着します", 0, 9.14, 2.47, .17, bahan("#ffb547", .5, nyala=4))


def bus():
    luar(8.0, False)
    lantai, krem, logam = bahan("#6e6a70", .6), bahan("#e8e2d4", .5), bahan("#e8b73a", .3, .8)
    kursi, merah = bahan("#31549a", .9), bahan("#c8463a", .6)
    kotak(0, 4, -.1, 3.0, 10, .1, lantai)
    for sisi in (-1, 1):
        x = sisi * 1.42
        rangkaian(x, sisi, -1, 8.6, 1.0, 2.2, krem, 1.6)
        for y in (2.2, 3.4, 4.6, 5.8):
            kotak(x - sisi * .42, y, .5, .66, .6, .16, kursi, bevel=.07)
            kotak(x - sisi * .42, y - .34, .6, .66, .16, .82, kursi, bevel=.09)
            kotak(x - sisi * .42, y, 0, .12, .12, .5, bahan("#4a4a55", .5, .5))
            batang((x - sisi * .72, y - .42, 1.4), (x - sisi * .72, y - .42, 1.56), .022, logam)
            batang((x - sisi * .72, y - .42, 1.56), (x - sisi * .16, y - .42, 1.56), .022, logam)
        for y in (1.6, 4.0, 6.4):
            batang((x - sisi * .75, y, 0), (x - sisi * .75, y, 2.5), .026, logam)
            kotak(x - sisi * .77, y, 1.15, .09, .11, .1, bahan("#d8333a", .5, nyala=1.5))   # tombol turun
        batang((x - sisi * .75, -1, 2.2), (x - sisi * .75, 8, 2.2), .022, logam)
        for k in range(10):
            y = 1.0 + k * .68
            batang((x - sisi * .75, y, 2.2), (x - sisi * .75, y, 1.98), .008, bahan("#4a4f5e", .8), n=6)
            cincin(x - sisi * .75, y, 1.91, .065, .015, bahan("#f4f4f7", .5))
    for n, x, y, topi in (("dewi-duduk", -1.0, 3.4, True), ("joon-duduk", 1.0, 3.4, False), ("mei-duduk", 1.0, 4.6, False), ("sota-duduk", -1.0, 5.8, False), ("citra-duduk", 1.0, 5.8, True)):
        npc(n, x, y - .02, .3, 180, topi=topi)
    npc("ren-tiang", .67 - 66 * .0043, 4.07, 0, 0, .0043)
    npc("rika-tiang2", -.67 + 66 * .0043, 6.47, 0, 0, .0043)
    kotak(0, 4, 2.6, 3.0, 10, .1, krem)
    for sx in (-.6, .6):
        kotak(sx, 4, 2.56, .2, 8, .04, bahan("#fff8ea", .4, nyala=4.0 if MALAM else 1.8))
    for y in (2, 5):
        lampu_area(0, y, 2.45, 22 if MALAM else 16, 1.1)
    # depan: kaca lebar, dasbor, sopir di kanan (Jepang: setir kanan)
    kotak(0, 8.6, 0, 2.9, .2, .95, krem, bevel=.05)
    kotak(0, 8.4, .95, 2.9, .5, .14, bahan("#2b2e3a", .5), bevel=.05)
    for sx in (-1.42, -.05, 1.42):
        kotak(sx, 8.62, .95, .09, .1, 1.45, bahan("#2b2e3a", .5))
    kotak(0, 8.6, 2.3, 2.9, .2, .35, krem)
    kotak(0, 8.47, 2.33, 1.3, .05, .26, bahan("#10151f", .3))
    tulis("次、停まります", 0, 8.42, 2.46, .15, bahan("#ffb547", .5, nyala=4))
    kotak(.75, 7.7, .55, .55, .5, .14, kursi, bevel=.06), kotak(.75, 7.45, .65, .55, .14, .75, kursi, bevel=.07)
    npc("hayate-duduk", .75, 7.68, .35, 180)   # sopir
    cincin(.75, 8.12, 1.05, .2, .026, bahan("#1d1d24", .5), math.radians(62))
    kotak(.2, 8.2, .2, .26, .24, .9, merah, bevel=.04)   # mesin bayar


{"kereta": kereta, "bus": bus}[MODA]()

# kamera, langit, matahari
cam = bpy.data.cameras.new("c")
cam.lens, cam.sensor_width, cam.clip_end = 19.5, 36, 600
ko = bpy.data.objects.new("c", cam)
ko.location = (0, 0, 1.62) if MODA == "kereta" else (-.12, 0, 1.68)
ko.rotation_euler = (math.radians(87), 0, 0)
SC.collection.objects.link(ko)
SC.camera = ko
dunia_ = bpy.data.worlds.new("l")
dunia_.use_nodes = True
bg = dunia_.node_tree.nodes["Background"]
bg.inputs[0].default_value = lin("#16214a" if MALAM else "#a9cdf5")
bg.inputs[1].default_value = .7 if MALAM else .95
SC.world = dunia_
s = bpy.data.lights.new("s", "SUN")
s.energy, s.color, s.angle = (.25, (.6, .72, 1), .05) if MALAM else (3.2, (1, .9, .76), .04)
so = bpy.data.objects.new("s", s)
so.rotation_euler = (math.radians(48), math.radians(34), 0)
SC.collection.objects.link(so)

SC.render.engine = "CYCLES"
SC.cycles.samples, SC.cycles.use_denoising = SAMPEL, True
SC.cycles.max_bounces, SC.cycles.diffuse_bounces, SC.cycles.glossy_bounces = 5, 3, 3
SC.cycles.use_adaptive_sampling, SC.cycles.adaptive_threshold = True, .03
SC.render.resolution_x, SC.render.resolution_y, SC.render.resolution_percentage = 1280, 720, int(SKALA * 100)
SC.render.use_persistent_data = True
SC.view_settings.view_transform = "Standard"
SC.view_settings.exposure = -.15
os.makedirs(FOLDER, exist_ok=True)
for f in range(AWAL, AKHIR + 1):
    if os.path.exists(os.path.join(FOLDER, f"{MODA}-{WAKTU}-{f:03d}.png")):
        continue   # lanjutkan render yang terputus
    LUAR.location.y = -PERIODE * (f - 1) / BINGKAI
    SC.render.filepath = os.path.join(FOLDER, f"{MODA}-{WAKTU}-{f:03d}.png")
    bpy.ops.render.render(write_still=True)
    print("BINGKAI", f, flush=True)
