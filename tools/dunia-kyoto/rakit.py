"""Perkakas Blender untuk peta dunia bertema Kyoto tempo dulu.

Koordinat peta = persen gambar (x kanan, y bawah), sama dengan js/dunia.js.
Satu satuan dunia = 1/160 lebar peta. Kamera ortografik dari selatan, miring 40 derajat.
Bangunan: titik asal di tengah dinding DEPAN, badan memanjang ke utara (+y).
"""
import math
import os

import bpy
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial import cKDTree

ELEV = math.radians(40)
SIN, COS = math.sin(ELEV), math.cos(ELEV)
RW, RH = 3840, 2160   # cukup tajam untuk laptop layar penuh dan HP layar rapat
FONT = "/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf"
rng = np.random.default_rng(7)
GRUP = []          # [kelas, x%, y%, jari-jari blok (persen)] per grup; indeks+1 = warna id
_mats = {}


TINGGI = None      # peta bertingkat: fungsi (x%, y%) -> tinggi tanah; posisi di gambar tetap sama persis dengan persennya


def tinggi(x, y):
    return TINGGI(x, y) if TINGGI else 0


KAMERA = (33, 330)   # sudut turun kamera (derajat) dan jaraknya: lurus dari depan, agak rendah, dengan perspektif. None = kamera lama tanpa perspektif


def _kamera():
    e, jarak = math.radians(KAMERA[0]), KAMERA[1]
    return math.sin(e), math.cos(e), jarak


def dunia(x, y, z=None):
    """persen gambar -> titik di tanah (atau di bidang setinggi z)"""
    if KAMERA:
        s, c, D = _kamera()
        cx, cy = (x - 50) * 1.6, (50 - y) * .9
        t = ((tinggi(x, y) if z is None else z) - D * s) / (cy * c - D * s)   # sinar dari kamera lewat bidang layar yang memuat titik 0,0,0
        return t * cx, -D * c + t * (cy * s + D * c)
    return (x - 50) * 1.6, ((50 - y) * .9 - tinggi(x, y) * COS) / SIN


def persen(v):
    """titik dunia -> persen gambar"""
    if KAMERA:
        s, c, D = _kamera()
        k = D / (D + v[1] * c - v[2] * s)
        return v[0] * k / 1.6 + 50, 50 - (v[1] * s + v[2] * c) * k / .9
    return v[0] / 1.6 + 50, 50 - (v[1] * SIN + v[2] * COS) / .9


# ---------------------------------------------------------------- bahan
def lin(c):
    c = c.lstrip("#")
    return tuple(((int(c[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4)) + (1,)


MUSIM, MALAM = os.environ.get("MUSIM", ""), os.environ.get("MALAM") == "1"   # "" = peta tanpa versi musim
assert MUSIM in ("", "semi", "panas", "gugur", "dingin"), MUSIM
SALJU = MUSIM == "dingin"
# per kondisi [siang, malam]: langit, kuat langit, matahari (daya, warna, lebar sudut, kemiringan°, arah°)
SUASANA = {
    "semi": (("#cdd0fa", .82, (4.3, (1, .82, .6), .025, 52, -42)), ("#404690", .62, (.5, (.66, .7, 1), .08, 38, -30))),
    "panas": (("#c4d2ff", .78, (4.9, (1, .87, .64), .025, 44, -36)), ("#24467f", .6, (.5, (.58, .76, 1), .08, 38, -30))),
    "gugur": (("#c4b2d6", .68, (4.6, (1, .7, .42), .025, 58, -50)), ("#473f7c", .6, (.5, (.74, .68, 1), .08, 38, -30))),
    "dingin": (("#cfd8fb", 1.0, (2.6, (1, .83, .66), .035, 52, -42)), ("#33498c", .62, (.5, (.62, .74, 1), .08, 38, -30))),
}
# pewarnaan akhir di ruang linear, sebelum ACES: pajanan, saturasi, rona bayangan, rona terang, bloom
GRADASI = {
    "semi": ((1.3, 1.12, (.98, .94, 1.14), (1.04, 1, .95), .05), (2.1, 1.08, (.98, .96, 1.12), (1.04, 1, .96), .22)),
    "panas": ((1.18, 1.12, (.96, .95, 1.13), (1.04, 1, .94), .05), (2.1, 1.08, (.93, 1, 1.12), (1.04, 1, .95), .22)),
    "gugur": ((1.32, 1.08, (1, .96, 1.04), (1.05, 1, .93), .05), (2.1, 1.08, (1, .96, 1.08), (1.06, 1, .93), .24)),
    "dingin": ((1.14, 1.12, (.95, .95, 1.13), (1.03, 1, .97), .04), (1.9, 1.08, (.94, .99, 1.12), (1.04, 1, .95), .22)),
}
BULAT = 0   # lebar sudut tumpul (satuan benda); dipakai di dalam ruangan
LUAR = False   # benda di luar dinding: bayangannya hanya jatuh di luar, tidak menggelapkan ruangan
KOTAK_RUANG = None   # (4 sudut, tinggi) ruangan dalam satuan dunia
ID_BERSAMA = None   # diisi nomor grup: benda berikutnya ikut grup itu (batas 255 id)
LAMPU = []   # (x, y, z dunia, daya, warna): hanya menyala pada render malam


def bahan(nama, warna, kasar=.8, variasi=.18, skala=.6, nyala=0, regang=(1, 1, 1), logam=0):
    if nama in _mats:
        return
    variasi *= .3   # gaya diorama tanah liat: warna rata dan matte
    if not logam and kasar > .3:
        kasar = max(kasar, .85)
    m = bpy.data.materials.new(nama)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value = kasar, logam
    c = lin(warna)
    if not nyala and not nama.startswith(("daun", "sakura", "momiji", "ginkgo")):   # tekstur mikro permukaan
        bp, nm = nt.nodes.new("ShaderNodeBump"), nt.nodes.new("ShaderNodeTexNoise")
        ge = nt.nodes.new("ShaderNodeNewGeometry")
        nm.inputs["Scale"].default_value, nm.inputs["Detail"].default_value = 5, 3
        bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = .06 * kasar, .05
        nt.links.new(ge.outputs["Position"], nm.inputs["Vector"])
        nt.links.new(nm.outputs[0], bp.inputs["Height"])
        nt.links.new(bp.outputs[0], b.inputs["Normal"])
    if variasi:
        geo, mp = nt.nodes.new("ShaderNodeNewGeometry"), nt.nodes.new("ShaderNodeMapping")
        n, r = nt.nodes.new("ShaderNodeTexNoise"), nt.nodes.new("ShaderNodeValToRGB")
        mp.inputs["Scale"].default_value = regang
        n.inputs["Scale"].default_value = skala
        n.inputs["Detail"].default_value = 5
        r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .32, .68
        r.color_ramp.elements[0].color = tuple(v * (1 - variasi * 1.6) for v in c[:3]) + (1,)
        r.color_ramp.elements[1].color = tuple(min(1, v * (1 + variasi)) for v in c[:3]) + (1,)
        nt.links.new(geo.outputs["Position"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
        nt.links.new(n.outputs[0], r.inputs["Fac"])
        nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    else:
        b.inputs["Base Color"].default_value = c
    if nyala:
        b.inputs["Emission Color"].default_value = c
        b.inputs["Emission Strength"].default_value = nyala
    _mats[nama] = m


def selimut_salju():
    """bidang yang menghadap ke atas tertutup salju; bahan menyala dan tekstur tanah dilewati"""
    for m in _mats.values():
        b = m.node_tree.nodes.get("Principled BSDF")
        if not b or m.name in ("tanah", "air", "langit", "basah") or b.inputs["Emission Strength"].default_value > 0:
            continue
        nt, warna = m.node_tree, b.inputs["Base Color"]
        baru = lambda jenis: nt.nodes.new("ShaderNode" + jenis)
        geo, pisah, n, tambah, r, campur = baru("NewGeometry"), baru("SeparateXYZ"), baru("TexNoise"), baru("Math"), baru("MapRange"), baru("MixRGB")
        n.inputs["Scale"].default_value = .9
        nt.links.new(geo.outputs["Normal"], pisah.inputs[0])
        nt.links.new(geo.outputs["Position"], n.inputs["Vector"])
        tambah.operation = "MULTIPLY_ADD"
        nt.links.new(n.outputs[0], tambah.inputs[0])
        tambah.inputs[1].default_value = .45
        nt.links.new(pisah.outputs[2], tambah.inputs[2])
        r.inputs["From Min"].default_value, r.inputs["From Max"].default_value = 1.28, 1.31   # tepi salju tegas
        nt.links.new(tambah.outputs[0], r.inputs[0])
        tutup = r.outputs[0]
        if BULAT:   # dalam ruangan: hanya benda di luar dinding (bendera "luar") yang bersalju
            di_luar, kali = baru("Attribute"), baru("Math")
            di_luar.attribute_type, di_luar.attribute_name, kali.operation = "OBJECT", "luar", "MULTIPLY"
            nt.links.new(tutup, kali.inputs[0])
            nt.links.new(di_luar.outputs["Fac"], kali.inputs[1])
            tutup = kali.outputs[0]
        nt.links.new(tutup, campur.inputs[0])
        if warna.is_linked:
            nt.links.new(warna.links[0].from_socket, campur.inputs[1])
        else:
            campur.inputs[1].default_value = warna.default_value
        campur.inputs[2].default_value = lin("#f4f8ff")
        nt.links.new(campur.outputs[0], warna)
        halus = baru("Mix")   # salju sedikit lebih mengilap daripada dinding
        halus.inputs[2].default_value, halus.inputs[3].default_value = b.inputs["Roughness"].default_value, .42
        nt.links.new(tutup, halus.inputs[0])
        nt.links.new(halus.outputs[0], b.inputs["Roughness"])


def semua_bahan():
    B = bahan
    B("genteng", "#4d5a6e", .55, .22, .5)
    B("nok", "#39445a", .5, .1)
    B("hiwada", "#6e4a34", .9, .25, .8)        # atap kulit kayu hinoki (kuil/istana)
    B("jerami", "#c79a4b", 1, .3, 1.2)
    B("plester", "#f3e8d0", .9, .07, .3)
    B("putih", "#fbf7ee", .9, .04, .3)
    B("kayu", "#6b432a", .8, .25, 1.2, regang=(3, 3, .5))
    B("kayutua", "#432a1e", .8, .2, 1.2)
    B("kayumuda", "#b98550", .8, .22, 1, regang=(4, .4, 1))
    B("papan", "#a87343", .8, .25, .8, regang=(3, .3, 1))
    B("merah", "#d8402a", .55, .1)
    B("hitam", "#26232a", .5, .1)
    B("emas", "#e8b740", .3, .1)
    B("batu", "#9b9a94", .95, .22, .7)
    B("batugelap", "#5b5862", .95, .3, .4)
    B("batumuda", "#c9c3b4", .95, .15, .5)
    B("kaca", "#5d8296", .1, .1)
    B("shoji", "#fff0c8", .9, 0, nyala=.35)
    B("lampion", "#ff6a3c", .6, 0, nyala=1.1)
    B("lampionk", "#ffd98a", .6, 0, nyala=1.2)
    B("apioni", "#ff5a26", .6, 0, nyala=5)
    B("sakura", "#f7a8c4", .9, .16, .5)
    B("sakuram", "#fdd0de", .9, .1, .5)
    B("momiji", "#dd5a2a", .9, .25, .5)
    B("ginkgo", "#eab93a", .9, .2, .5)
    B("daun", "#5d9a45", .9, .28, .5)
    B("daunm", "#86b950", .9, .2, .5)
    B("matsu", "#2f6b45", .9, .25, .6)
    B("bambu", "#7fa648", .6, .2, .5)
    B("batang", "#5b3b2b", .95, .25, 1)
    B("rumput", "#76a644", .95, .25, .3)
    B("bunga", "#ffe9f1", .9, 0)
    B("bungak", "#ffd23e", .9, 0)
    B("anyam", "#c49a5a", .9, .25, 1.4)
    B("gerabah", "#a9583a", .7, .2, .8)
    B("sayur", "#5fa33c", .9, .3, 2)
    B("tomat", "#d5402e", .6, .2, 2)
    B("jeruk", "#ee8f2b", .6, .2, 2)
    B("ikan", "#8fb1c4", .3, .2, 2)
    B("besi", "#4a4f58", .4, .1)
    B("nila", "#2f4f86", .95, .12)
    B("airpanas", "#8fd8d2", .12, .15, .3)
    B("tanahgelap", "#5a3d2a", 1, .2, 1)
    m = bpy.data.materials.new("air")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    n, bp, geo, mp = (nt.nodes.new(k) for k in ("ShaderNodeTexNoise", "ShaderNodeBump", "ShaderNodeNewGeometry", "ShaderNodeMapping"))
    r = nt.nodes.new("ShaderNodeValToRGB")
    mp.inputs["Scale"].default_value = (.35, .9, 1)
    n.inputs["Scale"].default_value = .55
    n.inputs["Detail"].default_value = 1
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .35, .72
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = lin("#2f97b3"), lin("#56bccb")
    bp.inputs["Strength"].default_value = .35
    b.inputs["Roughness"].default_value = .12
    for a, c in ((geo.outputs["Position"], mp.inputs[0]), (mp.outputs[0], n.inputs["Vector"]), (n.outputs[0], r.inputs["Fac"]),
                 (r.outputs[0], b.inputs["Base Color"]), (n.outputs[0], bp.inputs["Height"]), (bp.outputs[0], b.inputs["Normal"])):
        nt.links.new(a, c)
    _mats["air"] = m


def kain(warna):
    bahan("kain" + warna, warna, .95, .08, .8)
    return "kain" + warna


# ---------------------------------------------------------------- pembangun geometri
class G:
    """Satu benda di peta. kelas: solid = seluruh siluet menghalangi | occ = tampil di depan karakter di belakangnya,
    hanya alasnya menghalangi (jari = (rx, ry) persen) | lantai = boleh diinjak | hias = tidak menghalangi."""

    def __init__(s, x, y, yaw=0, skala=1, kelas="solid", jari=None, z=0):
        X, Y = dunia(x, y)
        s.M = Matrix.Translation((X, Y, z + tinggi(x, y))) @ Matrix.Rotation(math.radians(yaw), 4, "Z") @ Matrix.Scale(skala, 4)
        s.isi, s.tanpa_bayangan = {}, False
        if not ID_BERSAMA:
            GRUP.append([kelas, x, y, jari or []])
        s.id = ID_BERSAMA or len(GRUP)
        s.obj = []

    def mesh(s, m, v, f):
        V, F = s.isi.setdefault(m, ([], []))
        o = len(V)
        V.extend(map(tuple, v))
        F.extend([tuple(int(i) + o for i in q) for q in f])

    def kotak(s, m, x, y, z, w, d, h, rot=0, ry=0):
        """pusat x,y ; alas z ; ukuran w,d,h"""
        v = np.array([[a * w / 2, b * d / 2, c * h] for c in (0, 1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], float)
        if ry:
            c, n = math.cos(ry), math.sin(ry)
            v = np.stack([v[:, 0] * c + v[:, 2] * n, v[:, 1], -v[:, 0] * n + v[:, 2] * c], 1)
        if rot:
            c, n = math.cos(rot), math.sin(rot)
            v = np.stack([v[:, 0] * c - v[:, 1] * n, v[:, 0] * n + v[:, 1] * c, v[:, 2]], 1)
        s.mesh(m, v + [x, y, z], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])

    def tabung(s, m, titik, jari, n=8):
        """pipa mengikuti titik-titik; jari = angka atau daftar per titik"""
        P = [Vector(p) for p in titik]
        R = jari if hasattr(jari, "__len__") else [jari] * len(P)
        v, f = [], []
        for i, p in enumerate(P):
            a = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            u = a.cross(Vector((0, 1, 0)) if abs(a.y) < .9 else Vector((1, 0, 0))).normalized()
            w = a.cross(u)
            for k in range(n):
                t = 2 * math.pi * k / n
                v.append(p + (u * math.cos(t) + w * math.sin(t)) * R[i])
        for i in range(len(P) - 1):
            for k in range(n):
                q = (k + 1) % n
                f.append((i * n + k, i * n + q, (i + 1) * n + q, (i + 1) * n + k))
        f += [tuple(range(n))[::-1], tuple(range((len(P) - 1) * n, len(P) * n))]
        s.mesh(m, v, f)

    def tiang(s, m, x, y, z, r, h, r2=None, n=10):
        s.tabung(m, [(x, y, z), (x, y, z + h)], [r, r if r2 is None else r2], n)

    def gumpal(s, m, x, y, z, r, pipih=.7, kasar=.18, n=9):
        """bola tak rata: batu, semak"""
        v, f = [], []
        fase = rng.uniform(0, 6, 4)
        for i in range(n + 1):
            for k in range(2 * n):
                a, b = math.pi * i / n, math.pi * k / n
                d = r * (1 + kasar * (math.sin(3 * b + fase[0]) * math.sin(2 * a + fase[1]) + .6 * math.sin(5 * b + fase[2]) * math.sin(4 * a + fase[3])))
                v.append((x + d * math.sin(a) * math.cos(b), y + d * math.sin(a) * math.sin(b), z + d * math.cos(a) * pipih))
        for i in range(n):
            for k in range(2 * n):
                q = (k + 1) % (2 * n)
                f.append((i * 2 * n + k, (i + 1) * 2 * n + k, (i + 1) * 2 * n + q, i * 2 * n + q))
        s.mesh(m, v, f)

    def daun(s, m, pusat, jari, n, ukuran, pipih=.75):
        """n helai daun kecil di permukaan gumpalan"""
        pusat, jari = np.asarray(pusat, float), np.asarray(jari, float)
        k = rng.choice(len(pusat), n, p=jari ** 2 / (jari ** 2).sum())
        a = rng.normal(size=(n, 3))
        a /= np.linalg.norm(a, axis=1)[:, None]
        p = pusat[k] + a * (jari[k] * rng.uniform(.72, 1.06, n))[:, None] * [1, 1, pipih]
        t = np.cross(a + rng.normal(scale=.5, size=(n, 3)), rng.normal(size=(n, 3)))
        t /= np.linalg.norm(t, axis=1)[:, None]
        b = np.cross(a + rng.normal(scale=.3, size=(n, 3)), t)
        b /= np.linalg.norm(b, axis=1)[:, None]
        u = ukuran * rng.uniform(.7, 1.3, n)[:, None]
        v = np.stack([p - t * u, p - b * u * .7, p + t * u, p + b * u * .7], 1).reshape(-1, 3)
        s.mesh(m, v, np.arange(n * 4).reshape(-1, 4))

    def atap(s, jenis, W, D, H, z, x=0, y=0, m="genteng", rusuk=.9, naik=.8, lekuk=.45, nok="nok", putar=False, tebal=.55):
        """atap genteng dari peta ketinggian. jenis: pelana | limas | irimoya. Nok sejajar x (putar=True: sejajar y)."""
        dl = .22 if max(W, D) < 34 else .3
        nx, ny = int(W / dl) | 1, int(D / dl) | 1
        gx, gy = np.meshgrid(np.linspace(-W / 2, W / 2, nx), np.linspace(-D / 2, D / 2, ny))
        ty, tx = 1 - np.abs(gy) / (D / 2), (W / 2 - np.abs(gx)) / (D / 2)
        gable = W / 2 - .42 * D / 2
        if jenis == "pelana":
            t = ty
        elif jenis == "limas":
            t = np.minimum(ty, tx)
        else:
            t = np.where(np.abs(gx) < gable, ty, np.minimum(ty, tx))
        dasar = lambda q: H * ((1 - lekuk) * q + lekuk * q * q)
        sisi = (t < ty - 1e-6)
        gz = dasar(t)
        lift = naik * (np.abs(gx) / (W / 2)) ** 5 * ((np.abs(gy) / (D / 2)) ** 3 if jenis != "pelana" else 1)
        gz = gz + lift
        if rusuk:
            u = np.where(sisi, gy, gx)
            gz = gz + .17 * np.abs(np.cos(math.pi * u / rusuk)) ** 3 - .13 * np.modf(np.where(sisi, tx, ty) * D / 2 / 1.15)[0]   # rusuk + susunan genteng
        put = (lambda P: np.stack([P[:, 1], P[:, 0], P[:, 2]], 1)) if putar else (lambda P: P)
        v = np.stack([gx.ravel(), gy.ravel(), gz.ravel()], 1)
        i = np.arange(nx * ny).reshape(ny, nx)
        q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        beda = np.abs(gz[:-1, :-1] - gz[:-1, 1:]).ravel()
        curam = (beda > .5) if jenis == "irimoya" else np.zeros(len(q), bool)
        off = np.array([x, y, z])
        s.mesh(m, put(v) + off, q[~curam])
        if curam.any():
            s.mesh("plester", put(v) + off, q[curam])
        tepi = np.concatenate([i[0, :], i[1:, -1], i[-1, -2::-1], i[-2:0:-1, 0]])
        atas, L = v[tepi], len(tepi)
        bawah = atas - [0, 0, tebal]
        s.mesh("kayutua", put(np.concatenate([atas, bawah])) + off, [(a, (a + 1) % L, (a + 1) % L + L, a + L) for a in range(L)])
        if not nok:
            return
        tg = lambda a, b: tuple((put(np.array([[a, b, 0.]])) + off)[0][:2])
        ujung = {"pelana": W / 2, "limas": max(0, W / 2 - D / 2), "irimoya": gable}[jenis]
        rr = .32 + .012 * W
        if ujung > .3:
            ln = float(naik if jenis == "pelana" else 0)
            pts = [(*tg(a, 0), z + H + rr * .8 + ln * (abs(a) / ujung) ** 5) for a in np.linspace(-ujung, ujung, 9)]
            s.tabung(nok, pts, rr)
            for a in (-ujung, ujung):
                s.gumpal(nok, *tg(a, 0), z + H + rr + ln + .1, rr * 1.5, 1.2, 0, 5)
        if jenis != "pelana":
            t0 = 1 if jenis == "limas" else .42
            for sx in (-1, 1):
                for sy in (-1, 1):
                    pts = []
                    for q_ in np.linspace(0, t0, 8):
                        a, b = sx * (W / 2 - q_ * D / 2), sy * (D / 2) * (1 - q_)
                        pts.append((*tg(a, b), z + dasar(q_) + naik * (abs(a) / (W / 2)) ** 5 * (abs(b) / (D / 2)) ** 3 + .3))
                    s.tabung(nok, pts, rr * .72, 6)
        if jenis != "limas":
            for sx in (-1, 1):
                for sy in (-1, 1):
                    q0 = 0 if jenis == "pelana" else .42
                    a = sx * (ujung - .25)
                    s.tabung(nok, [(*tg(a, sy * D / 2 * (1 - q_)), z + dasar(q_) + (naik if jenis == "pelana" else 0) + .22) for q_ in np.linspace(q0, 1, 7)], rr * .6, 6)

    def tulis(s, teks, x, y, z, ukuran, m="hitam", miring=90, tebal=.05, gemuk=0):
        c = bpy.data.curves.new("t", "FONT")
        c.body, c.size, c.extrude, c.align_x, c.align_y = teks, ukuran, tebal, "CENTER", "CENTER"
        c.offset = gemuk
        c.font = bpy.data.fonts.load(FONT, check_existing=True)
        c.materials.append(_mats[m])
        o = bpy.data.objects.new("teks", c)
        o.matrix_world = s.M @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(miring), 4, "X")
        bpy.context.collection.objects.link(o)
        o.color = (s.id / 255, 0, 0, 1)

    def selesai(s):
        for m, (v, f) in s.isi.items():
            me = bpy.data.meshes.new(m)
            me.from_pydata(v, [], f)
            me.materials.append(_mats[m])
            if m in ("batu", "daun", "daunm", "air", "airpanas", "nok", "batang", "gerabah", "lampion", "lampionk"):
                me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
            o = bpy.data.objects.new(m, me)
            o.matrix_world = s.M
            o.color = (s.id / 255, 0, 0, 1)
            if BULAT and not m.startswith("daun"):
                me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
                t = o.modifiers.new("tumpul", "BEVEL")
                t.width, t.segments, t.limit_method, t.angle_limit, t.harden_normals = BULAT, 2, "ANGLE", math.radians(50), True
            o.visible_shadow = not s.tanpa_bayangan
            o["luar"] = float(LUAR)   # pecahan supaya terbaca node Attribute di selimut_salju
            bpy.context.collection.objects.link(o)
        return s

    def di(s, x, y, z=0):
        """titik lokal -> persen gambar"""
        return tuple(round(v, 1) for v in persen(s.M @ Vector((x, y, z))))


# ---------------------------------------------------------------- lukisan tanah
class Tanah:
    """Masker dilukis dalam persen, lalu diwarnai prosedural dan dijadikan tekstur + relief (air = cekungan)."""

    def __init__(s, dasar="rumput"):
        s.dasar, s.m = dasar, {}

    def _d(s, jenis):
        if jenis not in s.m:
            s.m[jenis] = Image.new("L", (RW, RH), 0)
        return ImageDraw.Draw(s.m[jenis])

    @staticmethod
    def _p(t):
        return [(x / 100 * RW, y / 100 * RH) for x, y in t]

    def poli(s, jenis, titik, isi=255):
        s._d(jenis).polygon(s._p(titik), fill=isi)

    def jalan(s, jenis, titik, lebar, isi=255):
        """jalur halus (Catmull-Rom) selebar persen-x"""
        P = [titik[0], *titik, titik[-1]]
        d, r = s._d(jenis), lebar / 200 * RW
        for i in range(1, len(P) - 2):
            a, b, c, e = (np.array(P[j], float) for j in (i - 1, i, i + 1, i + 2))
            for t in np.linspace(0, 1, 60):
                p = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3)
                x, y = p[0] / 100 * RW, p[1] / 100 * RH
                d.ellipse((x - r, y - r * SIN, x + r, y + r * SIN), fill=isi)

    def elips(s, jenis, x, y, rx, ry, isi=255):
        s._d(jenis).ellipse([(x - rx) / 100 * RW, (y - ry) / 100 * RH, (x + rx) / 100 * RW, (y + ry) / 100 * RH], fill=isi)

    @staticmethod
    def derau(skala, seed, okt=4):
        r, out, amp = np.random.default_rng(seed), np.zeros((RH, RW)), 1
        for o in range(okt):
            w, h = max(2, int(160 / skala * 2 ** o)), max(2, int(140 / skala * 2 ** o))
            out += amp * np.asarray(Image.fromarray(r.random((h, w)).astype("f4")).resize((RW, RH), Image.BICUBIC))
            amp *= .5
        return (out - out.min()) / (out.max() - out.min())

    def masker(s, jenis, rapi):
        if jenis not in s.m:
            return np.zeros((RH, RW))
        a = np.asarray(s.m[jenis].filter(ImageFilter.GaussianBlur((1.2 if rapi else 9) * RW / 2016)), float) / 255
        if not rapi:   # tepi organik
            a = (a + (s.derau(5, 11) - .5) * .7) * (a > .02)
        return np.clip((a - .5) * (3 if rapi else 22) + .5, 0, 1)   # tepi tajam, peralihan sekitar 2 piksel

    def serakan(s, peluang, n, seed):
        """topeng kelopak/daun kecil yang tajam, lebih rapat di tempat `peluang` tinggi"""
        r, im = np.random.default_rng(seed), Image.new("L", (RW, RH), 0)
        d, p = ImageDraw.Draw(im), r.random((n, 2)) * [RW, RH]
        for x, y in p[r.random(n) < peluang[p[:, 1].astype(int), p[:, 0].astype(int)]]:
            a, l = r.uniform(0, 6.3), r.uniform(2.2, 4) * RW / 2016
            u, v = np.array([math.cos(a), math.sin(a) * SIN]) * l, np.array([-math.sin(a), math.cos(a) * SIN]) * l * .55
            d.polygon([tuple(np.array([x, y]) + q) for q in (u, v, -u, -v)], fill=255)
        return np.asarray(im.filter(ImageFilter.GaussianBlur(.6)), float) / 255

    def lukis(s):
        """warna tanah (linear, RH x RW x 3), topeng air, corak besar"""
        Y, X = np.mgrid[0:RH, 0:RW]
        wx, wy = X / RW * 160, Y / RH * 90 / SIN
        if KAMERA:   # pola ubin mengikuti perspektif
            wx, wy = dunia(X / RW * 100, Y / RH * 100, 0)
            wx, wy = wx + 500, 500 - wy
        n1, n2, n3 = s.derau(22, 1), .5 + (s.derau(9, 2, 2) - .5) * .35, np.full((RH, RW), .5)   # corak besar dan lembut saja, tanpa bintik halus
        C = lambda h: np.array(lin(h)[:3])
        mix = lambda a, b, t: a + (b - a) * t[..., None]

        def ubin(pw, ph, warna, celah, bata=True):
            br = np.floor(wy / ph)
            gx = wx + (br % 2) * pw / 2 * bata + np.sin(br * 12.9) * pw * .15
            kol = np.floor(gx / pw)
            acak = np.modf(np.abs(np.sin(br * 127.1 + kol * 311.7) * 43758.5))[0]
            tp = np.minimum(np.minimum(gx % pw, pw - gx % pw), np.minimum(wy % ph, ph - wy % ph))
            return mix((C(celah) * .45 + C(warna) * .55) * np.ones((RH, RW, 3)), C(warna) * (.93 + .1 * acak)[..., None], np.clip(tp / .13, 0, 1))

        def lempeng(jarak, warna, celah):
            r = np.random.default_rng(5)
            a, b = np.meshgrid(np.arange(-1, 162 / jarak), np.arange(-1, 145 / jarak))
            p = (np.stack([a.ravel(), b.ravel()], 1) + r.uniform(-.33, .33, (a.size, 2))) * jarak
            d, i = cKDTree(p).query(np.stack([wx.ravel(), wy.ravel()], 1), k=2)
            tp, ac = (d[:, 1] - d[:, 0]).reshape(RH, RW), r.random(len(p))[i[:, 0]].reshape(RH, RW)
            return mix(C(celah) * np.ones((RH, RW, 3)), C(warna) * (.9 + .16 * ac)[..., None], np.clip((tp - .08) / .16, 0, 1))

        rumput = mix(mix(C("#5e8f3a") * np.ones((RH, RW, 3)), C("#8db552"), np.clip(n1 * 1.5 - .25, 0, 1)), C("#4d7d36"), np.clip((n2 - .6) * 2.4, 0, .6))
        jenis = {
            "rumput": lambda: mix(C("#b9853f") * np.ones((RH, RW, 3)), C("#8f6a35"), n2) if MUSIM == "gugur" else mix(C("#9aa268") * np.ones((RH, RW, 3)), C("#7d8350"), n2) if SALJU else rumput,
            "tanah": lambda: mix(C("#d9b57c") * np.ones((RH, RW, 3)), C("#b98d57"), np.clip(n2 * 1.3 - .3 + (n3 - .5) * .35, 0, 1)),
            "pasir": lambda: mix(C("#f0d9a4") * np.ones((RH, RW, 3)), C("#dfbf83"), n2),
            "tepi": lambda: mix(C("#8d6a45") * np.ones((RH, RW, 3)), C("#6b4c33"), n2),
            "kerikil": lambda: mix(C("#f1eadb") * np.ones((RH, RW, 3)), C("#cfc5b2"), np.clip(.5 + .5 * np.sin(wy * 5.2 + 1.5 * n2), 0, 1) * .55 + n3 * .25),
            "ubin": lambda: ubin(3.4, 2.3, "#c2b8a5", "#7d7566"),
            "batu": lambda: lempeng(2.6, "#b5b1a6", "#6f6d5c"),
            "gelap": lambda: mix(C("#5b4d54") * np.ones((RH, RW, 3)), C("#352c37"), np.clip(n2 * 1.4 - .2, 0, 1)),
            "aspal": lambda: mix(C("#77757c") * np.ones((RH, RW, 3)), C("#5f5e67"), np.clip(n2 * .9 + (n3 - .5) * .5, 0, 1)),
            "beton": lambda: mix(C("#b4b3b2") * np.ones((RH, RW, 3)), C("#9b9a9b"), np.clip(n2 * 1.2 - .2 + (n3 - .5) * .4, 0, 1)),
            "trotoar": lambda: ubin(1.7, 1.1, "#d6b793", "#bd9c78"),
            "marka": lambda: C("#f4efe2") * np.ones((RH, RW, 3)),
            "kuning": lambda: ubin(.8, .8, "#edbb3a", "#c08f22", False),
            "lumpur": lambda: mix(C("#7c5b3c") * np.ones((RH, RW, 3)), C("#5b402b"), n3),
        }
        warna = jenis[s.dasar]()
        air = s.masker("air", True)
        if SALJU:
            jenis["aspal"] = lambda: mix(C("#66656f") * np.ones((RH, RW, 3)), C("#dfe6f0"), np.clip((n2 - .74) * 2.6 + (n3 - .5) * .3, 0, .35))
        for j in ("rumput", "tepi", "lumpur", "gelap", "tanah", "kerikil", "batu", "ubin", "trotoar", "beton", "aspal", "marka", "kuning"):
            if j in s.m:
                t = s.masker(j, j not in ("rumput", "tepi", "gelap", "tanah"))
                warna = mix(warna, jenis[j](), t)
        if MUSIM in ("semi", "gugur") and s.dasar == "rumput" and not getattr(s, "polos", False):   # kelopak / daun kering berserakan
            serak = np.clip((s.derau(7, 21, 2) - .56) * 7, 0, 1) * np.clip((n1 - .3) * 2.2, 0, .8) * (1 - s.masker("aspal", True)) * (1 - air)
            warna = mix(warna, C("#f9bfd2") * np.ones((RH, RW, 3)) if MUSIM == "semi" else mix(C("#d9772b") * np.ones((RH, RW, 3)), C("#a8432a"), n2), s.serakan(serak, 26000, 31) * .9)
        if SALJU:   # salju menumpuk di luar badan jalan
            jalan = np.maximum(s.masker("aspal", True), air)
            warna = mix(warna, mix(C("#f3f7ff") * np.ones((RH, RW, 3)), C("#d3deee"), n2 * .8), np.clip((-.38 + n1 * .6 + (n2 - .5) * 1.5) * 90, 0, .85) * (1 - jalan))
        if air.any():
            pinggir = np.clip(np.asarray(s.m["air"].filter(ImageFilter.GaussianBlur(14 * RW / 2016)), float) / 255 * 28 - 4, 0, 1)
            warna = mix(warna, jenis["tepi"](), pinggir * (.85 if s.dasar == "rumput" else .12 if s.dasar == "pasir" else .4))
        return warna, air, n1

    def bangun(s, tumbuh=9000):
        warna, air, n1 = s.lukis()
        im = bpy.data.images.new("tanah", RW, RH, float_buffer=True, is_data=True)
        im.pixels.foreach_set(np.concatenate([np.clip(warna, 0, 1), np.ones((RH, RW, 1))], 2)[::-1].astype("f4").ravel())
        im.update()
        im.pack()
        # jala tanah: air = cekungan; melebar sedikit melewati tepi gambar
        nx, ny = 960, 560
        gx, gy = np.meshgrid(np.linspace(-4, 104, nx), np.linspace(-4, 104, ny))
        px, py = np.clip(gx / 100 * RW, 0, RW - 1).astype(int), np.clip(gy / 100 * RH, 0, RH - 1).astype(int)
        dalam = np.asarray(s.m["air"].filter(ImageFilter.GaussianBlur(3 * RW / 2016)), float)[py, px] / 255 if "air" in s.m else air[py, px]   # lereng tepi air tetap landai supaya garis pantainya tidak bergerigi
        z = -1.9 * dalam + (.22 * (n1[py, px] - .5) if s.dasar == "rumput" else 0)
        naik = np.vectorize(tinggi, otypes=[float])(gx, gy)
        X_, Y_ = dunia(gx, gy, naik) if KAMERA else ((gx - 50) * 1.6, ((50 - gy) * .9 - naik * COS) / SIN)
        v = np.stack([X_, Y_, z + naik], -1).reshape(-1, 3)
        i = np.arange(nx * ny).reshape(ny, nx)
        q = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
        me = bpy.data.meshes.new("tanah")
        me.from_pydata(v.tolist(), [], q.tolist())
        uv = me.uv_layers.new()
        idx = np.empty(len(me.loops), int)
        me.loops.foreach_get("vertex_index", idx)
        uv.data.foreach_set("uv", np.stack([gx.ravel()[idx] / 100, 1 - gy.ravel()[idx] / 100], 1).ravel().astype("f4"))
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        m = bpy.data.materials.new("tanah")
        m.use_nodes = True
        nt = m.node_tree
        t, bp = nt.nodes.new("ShaderNodeTexImage"), nt.nodes.new("ShaderNodeBump")
        t.image, t.extension = im, "EXTEND"
        bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = .25, .3
        b = nt.nodes["Principled BSDF"]
        b.inputs["Roughness"].default_value = .95
        nt.links.new(t.outputs[0], b.inputs["Base Color"])
        nt.links.new(t.outputs[0], bp.inputs["Height"])
        nt.links.new(bp.outputs[0], b.inputs["Normal"])
        me.materials.append(m)
        o = bpy.data.objects.new("tanah", me)
        o.color = (0, 0, 0, 1)
        bpy.context.collection.objects.link(o)
        if air.any():
            a = G(50, 50, kelas="air", z=-.75)
            a.kotak("air", 0, 0, -.01, 260, 260, .01)   # kamera perspektif melihat sampai sekitar 116 satuan ke belakang
            a.selesai()
        tumbuh //= 5   # cukup beberapa rumpun, bukan hamparan berbintik
        if s.dasar == "rumput" and tumbuh:   # rumpun rumput & bunga hanya di rumput polos
            tutup = sum(np.asarray(k.filter(ImageFilter.GaussianBlur(6 * RW / 2016)), float) for k in s.m.values()) if s.m else np.zeros((RH, RW))
            p = rng.uniform(0, 100, (tumbuh, 2))
            ok = tutup[(p[:, 1] / 100 * RH).astype(int), (p[:, 0] / 100 * RW).astype(int)] < 8
            g = G(50, 50, kelas="hias")
            for k, (x, y) in enumerate(p[ok]):
                X_, Y_ = dunia(x, y)
                Z_ = tinggi(x, y)
                if k % 14 == 0:
                    g.gumpal("bunga" if k % 28 else "bungak", X_, Y_, Z_ + .35, .22, .7, 0, 3)
                    continue
                v, f = [], []
                for j in range(4):
                    a, l = rng.uniform(0, 6.3), rng.uniform(.5, 1.1)
                    dx, dy = math.cos(a), math.sin(a)
                    v += [(X_ - dy * .09, Y_ + dx * .09, Z_), (X_ + dy * .09, Y_ - dx * .09, Z_), (X_ + dx * .4 * l, Y_ + dy * .4 * l, Z_ + l)]
                    f.append((j * 3, j * 3 + 1, j * 3 + 2))
                g.mesh("rumput", v, f)
            g.selesai()


# ---------------------------------------------------------------- render
def siap():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    GRUP.clear()
    import addon_utils
    addon_utils.enable("cycles", default_set=True)
    semua_bahan()


def _simpan(path, sampel, denoise):
    sc = bpy.context.scene
    sc.cycles.samples, sc.cycles.use_denoising = sampel, denoise
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def _aces(x):
    """ACES Filmic (pendekatan RRT+ODT Stephen Hill); masukan sRGB linear"""
    a = np.array([[.59719, .35458, .04823], [.076, .90834, .01566], [.0284, .13383, .83777]])
    b = np.array([[1.60475, -.53108, -.07367], [-.10208, 1.10813, -.00605], [-.00327, -.07276, 1.07602]])
    v = x @ a.T
    v = (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081)
    return np.clip(v @ b.T, 0, 1)


def _buram(x, r):
    """gaussian lewat gambar kecil: cepat untuk jari-jari besar"""
    from scipy.ndimage import gaussian_filter, zoom
    f = max(1, int(r / 3))
    k = gaussian_filter(x[::f, ::f], (r / f, r / f, 0))
    return zoom(k, (x.shape[0] / k.shape[0], x.shape[1] / k.shape[1], 1), order=1)


def warnai(folder, nama, musim, malam):
    """<nama>.exr (linear) + AO -> PNG sRGB"""
    im = bpy.data.images.load(os.path.join(folder, nama + ".exr"))
    im.colorspace_settings.name = "Linear Rec.709"
    w, h = im.size
    x = np.empty(w * h * 4, "f4")
    im.pixels.foreach_get(x)
    x = x.reshape(h, w, 4)[::-1, :, :3].astype(float)
    pajanan, saturasi, bayang, terang, bloom = GRADASI[musim][malam]
    ao = os.path.join(folder, nama.removesuffix("-malam").rsplit("-", 1)[0] + "-ao.png")
    if os.path.exists(ao):
        a = np.asarray(Image.open(ao).convert("L").resize((w, h)), float)[..., None] / 255
        x = x * (1 - (.5 if not malam else .35) * (1 - a) * np.clip(1.4 - x.max(-1, keepdims=True), 0, 1))
    cahaya = np.minimum(np.maximum(x - (.55 if malam else 1.1), 0), 3)
    x = x + bloom * sum(k * _buram(cahaya, r * w / 2016) for k, r in ((.9, 5), (.7, 18), (.6, 60)))
    x *= pajanan
    L = (x @ [.2126, .7152, .0722])[..., None]
    x = np.maximum(L + (x - L) * saturasi, 0)
    t = np.clip(L * 1.6, 0, 1) ** .7
    x = _aces(x * (np.array(bayang) * (1 - t) + np.array(terang) * t))
    x = np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - .055)
    x = np.clip(x, 0, 1)
    Image.fromarray((x * 255 + .5).astype("u1")).filter(ImageFilter.UnsharpMask(1.1, 45, 2)).save(os.path.join(folder, nama + "-warna.png"))
    print("histogram", nama, "hitam %.2f%% putih %.2f%%" % ((x.max(-1) < .03).mean() * 100, (x.min(-1) > .985).mean() * 100))


def _penimpa(sumber):
    m = bpy.data.materials.new("id_" + sumber)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e, o = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
    if sumber == "ao":
        a = nt.nodes.new("ShaderNodeAmbientOcclusion")
        a.samples, a.inputs["Distance"].default_value = 8, 3.5
        nt.links.new(a.outputs["AO"], e.inputs["Color"])
    elif sumber == "id":
        nt.links.new(nt.nodes.new("ShaderNodeObjectInfo").outputs["Color"], e.inputs["Color"])
    else:
        g, a = nt.nodes.new("ShaderNodeNewGeometry"), nt.nodes.new("ShaderNodeVectorMath")
        a.operation = "MULTIPLY_ADD"
        a.inputs[1].default_value = a.inputs[2].default_value = (.5, .5, .5)
        nt.links.new(g.outputs["Normal"], a.inputs[0])
        nt.links.new(a.outputs[0], e.inputs["Color"])
    nt.links.new(e.outputs[0], o.inputs["Surface"])
    return m


KAYU = ("lantaikayu", "kayumuda", "kayutua", "kayu", "papan", "anyam", "batang")
KILAP = {"nasi": .4, "putih": .4, "biru": .42, "tomat": .38, "jingga": .4, "kuningcat": .4, "hijautoko": .42, "magenta": .4, "fuji": .45, "sakura": .45, "karet": .5, "ubinputih": .16, "ubinabu": .18, "ubinhangat": .18, "gerabah": .55, "jeruk": .4}


def bahan_nyata():
    """dalam ruangan: serat kayu, kain berjahit, plastik/keramik mengilap, logam, layar menyala"""
    for nama, m in _mats.items():
        nt = m.node_tree
        p = nt.nodes.get("Principled BSDF")
        if not p:
            continue
        N, L = nt.nodes.new, nt.links.new
        warna = p.inputs["Base Color"]
        if nama.startswith(KAYU):
            geo, mp, nz, rm, mx, bp = N("ShaderNodeNewGeometry"), N("ShaderNodeMapping"), N("ShaderNodeTexNoise"), N("ShaderNodeValToRGB"), N("ShaderNodeMixRGB"), N("ShaderNodeBump")
            tambah = N("ShaderNodeVectorMath")
            kali = N("ShaderNodeMath")
            kali.operation, kali.inputs[1].default_value = "MULTIPLY", 60
            L(geo.outputs["Random Per Island"], kali.inputs[0]), L(geo.outputs["Position"], tambah.inputs[0]), L(kali.outputs[0], tambah.inputs[1])   # tiap papan punya serat sendiri
            mp.inputs["Scale"].default_value = (.09, 1.5, 1.5)
            nz.inputs["Scale"].default_value, nz.inputs["Detail"].default_value, nz.inputs["Distortion"].default_value = 1.5, 5, 1.1
            rm.color_ramp.elements[0].position, rm.color_ramp.elements[1].position = .36, .6
            rm.color_ramp.elements[0].color, rm.color_ramp.elements[1].color = (.62, .5, .42, 1), (1, 1, 1, 1)
            mx.blend_type, mx.inputs["Fac"].default_value = "MULTIPLY", .62
            if warna.links:
                L(warna.links[0].from_socket, mx.inputs[1])
            else:
                mx.inputs[1].default_value = warna.default_value
            L(tambah.outputs[0], mp.inputs[0]), L(mp.outputs[0], nz.inputs["Vector"]), L(nz.outputs[0], rm.inputs[0]), L(rm.outputs[0], mx.inputs[2]), L(mx.outputs[0], warna)
            bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = .12, .06
            L(nz.outputs[0], bp.inputs["Height"]), L(bp.outputs[0], p.inputs["Normal"])
            p.inputs["Roughness"].default_value = .36
        elif nama.startswith("kain"):   # tenunan halus + jahitan kotak-kotak
            geo, w1, w2, ad, bp = N("ShaderNodeNewGeometry"), N("ShaderNodeTexWave"), N("ShaderNodeTexWave"), N("ShaderNodeMath"), N("ShaderNodeBump")
            for w, arah in ((w1, "X"), (w2, "Y")):
                w.bands_direction, w.inputs["Scale"].default_value = arah, .16
                L(geo.outputs["Position"], w.inputs["Vector"])
            ad.operation = "MAXIMUM"
            L(w1.outputs["Fac"], ad.inputs[0]), L(w2.outputs["Fac"], ad.inputs[1])
            bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = .5, .22
            L(ad.outputs[0], bp.inputs["Height"]), L(bp.outputs[0], p.inputs["Normal"])
            p.inputs["Sheen Weight"].default_value = .35
        elif nama in KILAP:
            p.inputs["Roughness"].default_value = KILAP[nama]
            p.inputs["Coat Weight"].default_value, p.inputs["Coat Roughness"].default_value = .25, .18
        elif nama in ("logam", "emas", "besi"):
            p.inputs["Metallic"].default_value, p.inputs["Roughness"].default_value = .85 if nama != "besi" else .5, .28
        elif nama == "layar":
            p.inputs["Emission Strength"].default_value = 1.7
        elif nama.startswith("daun"):
            p.inputs["Subsurface Weight"].default_value, p.inputs["Subsurface Radius"].default_value = .15, (.3, .5, .1)


def cahaya_jendela(sun, sc):
    """berkas matahari berbentuk jendela di lantai: surya kedua yang hanya dihalangi topeng berlubang"""
    q = bpy.data.lights.new("berkas", "SUN")
    q.energy, q.color, q.angle = sun.data.energy * 1.7, (1, .8, .54), .007
    q = bpy.data.objects.new("berkas", q)
    q.rotation_euler = sun.rotation_euler
    sc.collection.objects.link(q)
    arah = sun.rotation_euler.to_matrix() @ Vector((0, 0, 1))
    z = 90
    lubang = [(x + a * 5.4, y + b * 5.4) for x, y in ((-30, 2), (22, -10)) for a in range(3) for b in range(3)]
    xs = sorted({-260, 260} | {round(v, 2) for x, _ in lubang for v in (x - 2.2, x + 2.2)})
    ys = sorted({-260, 260} | {round(v, 2) for _, y in lubang for v in (y - 2.2, y + 2.2)})
    v = [(x, y, 0) for y in ys for x in xs]
    f = []
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            cx, cy = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
            if not any(abs(cx - x) < 2.1 and abs(cy - y) < 2.1 for x, y in lubang):
                f.append((j * len(xs) + i, j * len(xs) + i + 1, (j + 1) * len(xs) + i + 1, (j + 1) * len(xs) + i))
    me = bpy.data.meshes.new("topeng")
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new("topeng", me)
    o.location, o.rotation_euler = arah * (z / arah.z), (0, 0, math.radians(-14))
    o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
    kol = bpy.data.collections.new("penghalang")
    sc.collection.children.link(kol)
    kol.objects.link(o)
    q.light_linking.blocker_collection, q.light_linking.receiver_collection = kol, bpy.data.collections["dalam"]


def pisah_cahaya(sun, sc):
    """matahari dalam dan matahari luar: bayangan tetangga tidak masuk ruangan, tetapi tetap jatuh di jalan dan rumput"""
    dalam, halang, luar, semua = (bpy.data.collections.new(n) for n in ("dalam", "halang", "luar", "semua"))
    for b in list(sc.collection.all_objects):
        if b.type not in ("MESH", "FONT"):
            continue
        di_luar = b.get("luar") or b.name == "tanah"
        (luar if di_luar else dalam).objects.link(b)
        if b.visible_shadow:
            semua.objects.link(b)
            if not di_luar:
                halang.objects.link(b)
    sudut, h = KOTAK_RUANG   # bayangan gedungnya sendiri
    me = bpy.data.meshes.new("gedung")
    me.from_pydata([(x, y, z) for z in (-3, h) for x, y in sudut], [], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    o = bpy.data.objects.new("gedung", me)
    o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
    sc.collection.objects.link(o)
    semua.objects.link(o)
    s2 = bpy.data.objects.new("surya-luar", sun.data.copy())
    s2.data.angle, s2.rotation_euler = .03, sun.rotation_euler
    if not MALAM:
        s2.data.energy *= 1.35
    sc.collection.objects.link(s2)
    s2.light_linking.receiver_collection, s2.light_linking.blocker_collection = luar, semua
    sun.light_linking.receiver_collection = dalam
    for b in list(sc.collection.all_objects):
        if b.type == "LIGHT" and b is not s2:
            b.light_linking.blocker_collection = halang


def render(folder, nama, sampel=64, skala=1.0, langit="#bcd7f2", surya=3.7):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.max_bounces = 5
    sc.render.resolution_x, sc.render.resolution_y = int(RW * skala), int(RH * skala)
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    cam = bpy.data.objects.new("kamera", bpy.data.cameras.new("kamera"))
    cam.data.type, cam.data.ortho_scale, cam.data.clip_end = "ORTHO", 160, 900
    cam.location = (0, -300 * COS, 300 * SIN)
    cam.rotation_euler = (math.pi / 2 - ELEV, 0, 0)
    if KAMERA:
        s, c, D = _kamera()
        cam.data.type, cam.data.angle = "PERSP", 2 * math.atan(80 / D)
        cam.location, cam.rotation_euler = (0, -D * c, D * s), (math.pi / 2 - math.radians(KAMERA[0]), 0, 0)
    sun = bpy.data.objects.new("surya", bpy.data.lights.new("surya", "SUN"))
    sun.data.energy, sun.data.angle, sun.data.color = surya, .12, (1, .93, .8)
    sun.rotation_euler = (math.radians(42), math.radians(-28), 0)
    if SALJU:
        selimut_salju()
    if MUSIM:
        langit, kuat, (sun.data.energy, sun.data.color, sun.data.angle, miring, arah) = SUASANA[MUSIM][MALAM]
        sun.rotation_euler = (math.radians(miring) * .8, math.radians(arah), 0)
        if BULAT:   # dalam ruangan: matahari lembut, cahaya langit lebih rata
            sun.data.angle, kuat = .1, kuat * (1.05 if MALAM else .95)
            bahan_nyata()
        for m in _mats.values():   # siang (sore): jendela dan lampu menyala lembut; malam penuh
            e = m.node_tree.nodes.get("Principled BSDF")
            if e and not MALAM:
                e.inputs["Emission Strength"].default_value *= .55
    if BULAT and MUSIM and not MALAM:   # lampu ruangan hangat tetap menyala tipis di siang hari
        for i, (x, y, z, daya, warna) in enumerate(LAMPU):
            q = bpy.data.lights.new(f"lampu{i}", "POINT")
            q.energy, q.color, q.shadow_soft_size = daya * .3, (1, .74, .46), 1.6
            q = bpy.data.objects.new(q.name, q)
            q.location = (x, y, z)
            bpy.context.collection.objects.link(q)
    if MALAM:
        for m in _mats.values():
            e = m.node_tree.nodes.get("Principled BSDF")
            if e and e.inputs["Emission Strength"].default_value:
                e.inputs["Emission Strength"].default_value *= 1.7
                if m.name in ("terang", "tanda", "shoji"):   # ±2900K
                    e.inputs["Emission Color"].default_value = lin("#ffc070" if m.name != "tanda" else "#ffe0b0")
        for i, (x, y, z, daya, warna) in enumerate(LAMPU):
            q = bpy.data.lights.new(f"lampu{i}", "POINT")
            q.energy, q.color, q.shadow_soft_size = daya, warna, .6
            q = bpy.data.objects.new(q.name, q)
            q.location = (x, y, z)
            bpy.context.collection.objects.link(q)
    for o in (cam, sun):
        bpy.context.collection.objects.link(o)
    if BULAT and MUSIM:
        pisah_cahaya(sun, sc)
        if not MALAM:
            sun.data.energy *= .72
            cahaya_jendela(sun, sc)
    sc.camera = cam
    w = bpy.data.worlds.new("langit")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = lin(langit)
    w.node_tree.nodes["Background"].inputs[1].default_value = kuat if MUSIM else .85
    sc.world = w
    sc.render.dither_intensity = 0
    sc.view_settings.view_transform = "Standard"
    if MUSIM:
        berkas = f"{nama}-{MUSIM}" + ("-malam" if MALAM else "")
        sc.render.image_settings.file_format, sc.render.image_settings.color_depth = "OPEN_EXR", "16"
        _simpan(os.path.join(folder, berkas + ".exr"), sampel, True)
        warnai(folder, berkas, MUSIM, MALAM)
        return   # bentuk sama di semua musim: id, normal, dan AO dari render tanpa MUSIM
    if not os.environ.get("BENTUK"):
        _simpan(os.path.join(folder, nama + "-warna.png"), sampel, True)
    sc.view_settings.view_transform = "Raw"
    sc.cycles.pixel_filter_type = "BOX"
    sc.cycles.filter_width = .01
    vl = bpy.context.view_layer
    vl.material_override = _penimpa("id")
    _simpan(os.path.join(folder, nama + "-id.png"), 1, False)
    vl.material_override = _penimpa("normal")
    _simpan(os.path.join(folder, nama + "-normal.png"), 4, False)
    if os.environ.get("BENTUK"):
        sc.cycles.pixel_filter_type = "BLACKMAN_HARRIS"
        sc.cycles.filter_width = 1.5
        sc.render.resolution_percentage = 40   # bayangan sudut lembut: cukup kecil lalu dibesarkan di warnai()
        vl.material_override = _penimpa("ao")
        _simpan(os.path.join(folder, nama + "-ao.png"), 24, True)
