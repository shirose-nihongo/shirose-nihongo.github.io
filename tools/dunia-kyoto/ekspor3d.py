"""Model peta dan kendaraan Dunia untuk Three.js (mini game yang bisa dikendalikan, js/dunia-dunia3d.js).
MUSIM=dingin python ekspor3d.py peta <nama> [...]    -> assets/dunia/3d/<nama>.bin (geometri + AO per titik) dan <nama>-tanah.webp
MUSIM=dingin python ekspor3d.py model <nama> [...]   -> assets/dunia/3d/m-<nama>.bin (satu benda di titik asal)
Isi .bin (gzip): u32 panjang JSON, JSON {titik, segi, skala}, posisi int16x3, normal int8x3 + 0, warna sRGB u8x3 + tanda (0 = biasa, 128 = tanpa salju, 255 = menyala), segitiga u32.
Sumbu Blender (x kanan, y utara, z atas) diubah menjadi sumbu three.js (x, z, -y)."""
import gzip
import json
import math
import os
import struct
import sys

import bpy
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import asakusa
import fuji
import pelabuhan
import peta
import rakit as r
import sendagi as kota
import taman
from padat import padatkan

KE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "dunia", "3d")
SKALA = 64   # langkah int16 per satuan


def kosongkan(modul, *nama):
    """benda yang nanti digerakkan mini game tidak ikut di peta"""
    for n in nama:
        setattr(modul, n, lambda *a, **k: None)


def rel_tanpa_kereta():
    """peta petualangan tanpa rel lama: mini game memasang lintasan panjangnya sendiri"""
    asli = taman.gunung_tambang

    def baru(x, y):
        lama = set(bpy.data.objects)
        asli(x, y)
        g = max(round(o.color[0] * 255) for o in set(bpy.data.objects) - lama if o.type == "MESH")
        for o in [o for o in bpy.data.objects if o not in lama and o.type == "MESH" and round(o.color[0] * 255) == g]:
            bpy.data.objects.remove(o, do_unlink=True)
    taman.gunung_tambang = baru


def warna_bahan(m):
    b = m.node_tree.nodes.get("Principled BSDF") if m and m.use_nodes else None
    if not b:
        return (.8, .8, .8), 0
    s = b.inputs["Base Color"]
    c = s.default_value
    if s.is_linked:
        n = s.links[0].from_node
        while n and n.type not in ("VALTORGB",):
            up = [i.links[0].from_node for i in n.inputs if i.is_linked and i.type == "RGBA"]
            if not up:
                break
            n = up[0]
        if n and n.type == "VALTORGB":
            a, z = (e.color for e in n.color_ramp.elements[:2])
            c = [(p + q) / 2 for p, q in zip(a, z)]
    nyala = b.inputs["Emission Strength"].default_value > 0
    if nyala:
        c = b.inputs["Emission Color"].default_value
    return tuple(c[:3]), 255 if nyala else 128 if m.name in ("air", "langit", "airpanas", "kacabening") else 0


def srgb(c):
    c = np.clip(np.asarray(c, float), 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def gabung(ambil):
    """semua mesh jadi satu, salju & modifier sudah diterapkan"""
    dg = bpy.context.evaluated_depsgraph_get()
    V, F, W, T, n = [], [], [], [], 0
    DAUN = ("daunbeku", "daun", "sakura", "sakuram", "daunm")
    lebat = sum(len(p.vertices) - 2 for o in ambil if o.type == "MESH" and o.data.name.split(".")[0] in DAUN for p in o.data.polygons)
    porsi = min(.6, 55000 / max(1, lebat))   # dedaunan dijarangkan sampai 55 ribu segitiga, helainya dibesarkan
    for o in ambil:
        e = o.evaluated_get(dg)
        me = e.to_mesh()
        me.calc_loop_triangles()
        if not len(me.loop_triangles):
            continue
        M = np.array(o.matrix_world)
        v = np.empty(len(me.vertices) * 3)
        me.vertices.foreach_get("co", v)
        v = v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
        f = np.empty(len(me.loop_triangles) * 3, int)
        me.loop_triangles.foreach_get("vertices", f)
        f = f.reshape(-1, 3)
        if np.linalg.det(M[:3, :3]) < 0:
            f = f[:, ::-1]
        mi = np.empty(len(f), int)
        me.loop_triangles.foreach_get("material_index", mi)
        bh = [warna_bahan(s.material) for s in o.material_slots] or [((.8,) * 3, 0)]
        nama = o.data.name.split(".")[0]
        if nama in DAUN and len(f) > 300:
            rng = np.random.default_rng(3)
            pilih = rng.random(len(f)) < porsi
            f, mi = f[pilih], mi[pilih]
            tengah = v[f].mean(1, keepdims=True)
            besar = tengah + (v[f] - tengah) * min(2.6, porsi ** -.42)
            v, f = besar.reshape(-1, 3), np.arange(len(f) * 3).reshape(-1, 3)
        mi = np.clip(mi, 0, len(bh) - 1)
        W.append(np.array([b[0] for b in bh])[mi])
        T.append(np.array([b[1] for b in bh])[mi])
        V.append(v), F.append(f + n)
        n += len(v)
        e.to_mesh_clear()
    return np.concatenate(V), np.concatenate(F), np.concatenate(W), np.concatenate(T)


def oklusi(V, F, sinar=20, jauh=7):
    """bayangan lembut di sudut dan bawah benda, per titik (BVH)"""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    pohon = BVHTree.FromPolygons(V.tolist(), F.tolist())
    n = normal_titik(V, F)
    rg = np.random.default_rng(1)
    d = rg.normal(size=(sinar, 3))
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    d[:, 2] = np.abs(d[:, 2])
    out = np.ones(len(V))
    for i in range(len(V)):
        a, kena = d + n[i] * 1.02, 0
        a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-9
        p = Vector(V[i] + n[i] * .04)
        for q in a:
            h = pohon.ray_cast(p, Vector(q), jauh)[3]
            if h is not None:
                kena += 1 - .6 * h / jauh
        out[i] = 1 - kena / sinar
    return out


def normal_titik(V, F):
    a = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    n = np.zeros_like(V)
    for k in range(3):
        np.add.at(n, F[:, k], a)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)


def tulis_bin(path, V, F, W, T, ao=None, halus=42):
    """titik dipecah menurut warna dan menurut sudut lipatan (halus derajat)"""
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    luas = np.linalg.norm(fn, axis=1)
    ok = luas > 1e-7
    F, W, T, fn, luas = F[ok], W[ok], T[ok], fn[ok], luas[ok]
    fu = fn / luas[:, None]
    # satukan titik di tempat yang sama supaya normal halus melintasi sambungan
    kunci = np.unique(np.round(V * 200).astype(np.int64), axis=0, return_inverse=True)[1].reshape(-1)
    sudut_ = kunci[F]
    order = np.argsort(sudut_.ravel(), kind="stable")
    fi = np.repeat(np.arange(len(F)), 3)[order]
    batas = np.flatnonzero(np.diff(sudut_.ravel()[order], prepend=-1))
    nrm = np.empty((len(F) * 3, 3))
    c = math.cos(math.radians(halus))
    for a, b in zip(batas, np.append(batas[1:], len(order))):
        ff = fi[a:b]
        m = fu[ff] @ fu[ff].T > c
        nrm[order[a:b]] = m @ fn[ff]
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
    pos = V[F.ravel()]
    kw = srgb(np.repeat(W, 3, 0))
    if ao is not None:
        kw = kw * np.where(np.repeat(T, 3)[:, None] == 255, 1, (.34 + .66 * ao[F.ravel()])[:, None])
    P = np.clip(np.round(np.stack([pos[:, 0], pos[:, 2], -pos[:, 1]], 1) * SKALA), -32767, 32767).astype("<i2")
    Nn = np.round(np.stack([nrm[:, 0], nrm[:, 2], -nrm[:, 1]], 1) * 127).astype("i1")
    C = np.concatenate([np.round(np.clip(kw, 0, 1) * 255), np.repeat(T, 3)[:, None]], 1).astype("u1")
    semua = np.concatenate([P.astype(int), (Nn // 6).astype(int), (C // 6).astype(int)], 1)
    _, i, balik = np.unique(semua, axis=0, return_index=True, return_inverse=True)
    urut = np.argsort(i)
    pet = np.empty(len(urut), int)
    pet[urut] = np.arange(len(urut))
    i, idx = i[urut], pet[balik.reshape(-1)]
    os.makedirs(KE, exist_ok=True)
    with open(path, "wb") as f:
        f.write(padatkan({"titik": len(i), "segi": len(idx) // 3, "skala": SKALA}, P[i], Nn[i], C[i], idx))
    print(os.path.basename(path), len(i), "titik", len(idx) // 3, "segi", os.path.getsize(path) // 1024, "KB", flush=True)


def ekspor_peta(nama):
    r.siap()
    r.TINGGI = None
    if nama == "tokyo":   # Tokyo utuh (peta layar awal): terbang dan berlayar
        import tokyo_peta
        tokyo_peta.tokyo()
    else:
        peta.PETA_FUNGSI[nama]()
    tanah = bpy.data.objects["tanah"]
    im = bpy.data.images["tanah"]
    a = np.empty(im.size[0] * im.size[1] * 4, "f4")
    im.pixels.foreach_get(a)
    a = a.reshape(im.size[1], im.size[0], 4)[::-1, :, :3]
    os.makedirs(KE, exist_ok=True)
    Image.fromarray((srgb(a) * 255).astype("u1")).resize((2048, 1152), Image.LANCZOS).save(os.path.join(KE, nama + "-tanah.webp"), quality=82, method=6)
    # jala tanah 960x560 -> 193x113
    v = np.empty(len(tanah.data.vertices) * 3)
    tanah.data.vertices.foreach_get("co", v)
    v = v.reshape(560, 960, 3)
    iy, ix = np.round(np.linspace(0, 559, 113)).astype(int), np.round(np.linspace(0, 959, 193)).astype(int)
    g = v[np.ix_(iy, ix)]
    q = np.arange(113 * 193).reshape(113, 193)
    Ft = np.concatenate([np.stack([q[1:, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 3), np.stack([q[1:, :-1], q[:-1, 1:], q[:-1, :-1]], -1).reshape(-1, 3)])
    Vt = g.reshape(-1, 3)
    benda = [o for o in bpy.data.objects if o.type in ("MESH", "FONT") and o is not tanah and o.data.name.split(".")[0] != "air"]
    V, F, W, T = gabung(benda)
    ao = oklusi(np.concatenate([V, Vt]), np.concatenate([F, Ft + len(V)]))
    tulis_bin(os.path.join(KE, nama + ".bin"), V, F, W, T, ao[:len(V)])
    # tanah: tinggi & AO sebagai berkas kecil; uv = persen gambar
    kep = json.dumps({"nx": 193, "ny": 113}).encode()
    kep += b" " * (-len(kep) % 4)
    T4 = np.zeros((len(Vt), 4), "<i2")
    T4[:, 0], T4[:, 1], T4[:, 2] = np.round(np.clip(Vt[:, 0] * SKALA, -32767, 32767)), np.round(Vt[:, 2] * SKALA), np.round(np.clip(-Vt[:, 1] * SKALA, -32767, 32767))
    T4[:, 3] = np.round(ao[len(V):] * 1000)
    with open(os.path.join(KE, nama + "-tanah.bin"), "wb") as f:
        f.write(gzip.compress(struct.pack("<I", len(kep)) + kep + T4.tobytes(), 9, mtime=0))


def tempat_rokok():
    """喫煙所 kecil di kota: sekat kaca, atap bertuliskan 喫煙所, dan dua asbak berdiri (seukuran orang di mode 3D)"""
    g = r.G(50, 60, kelas="occ")
    for a in (-4.2, -1.4, 1.4, 4.2):
        g.kotak("logam", a, 1.2, 0, .16, .16, 3.9)
    for a in (-2.8, 0, 2.8):
        g.kotak("kacabening", a, 1.2, .35, 2.6, .06, 2.7)
    for a in (-4.2, 4.2):
        g.kotak("logam", a, -1.2, 0, .16, .16, 2.6), g.kotak("kacabening", a, 0, .35, .06, 2.2, 2.1)
    g.kotak("hijautoko", 0, .9, 3.8, 8.9, 1.7, .2), g.kotak("nasi", 0, .02, 3.45, 8.9, .1, 1), g.tulis("喫煙所", .7, -.06, 3.92, .8, "hitam")
    kota.cakram(g, "tomat", -2.6, -.02, 3.95, .42), kota.cakram(g, "nasi", -2.6, -.1, 3.95, .31), g.kotak("hitam", -2.7, -.17, 3.9, .4, .04, .1), g.kotak("jingga", -2.42, -.17, 3.9, .1, .04, .1)
    for a in (-2, 2):
        g.tiang("besi", a, -.2, 0, .38, .1, n=16), g.tiang("logam", a, -.2, .1, .26, 1.15, n=16), g.tiang("karet", a, -.2, 1.25, .34, .12, n=16), g.tiang("krem", a, -.2, 1.36, .25, .03, n=16)
    g.selesai()


MODEL = {
    "rokok": tempat_rokok,
    "angsa": lambda: fuji.angsa(50, 60, 0, 1.3), "korsel": lambda: taman.korsel(50, 60), "cangkir": lambda: taman.tulip_cup(50, 60), "roket": lambda: taman.roket_putar(50, 60),
    "perahu": lambda: taman.perahu(50, 60, "#4fae92", 0, 1), "mobil": lambda: kota.mobil(50, 60, "tomat", 0, .8), "bus": lambda: kota.bus(50, 60, .8, 0),
    "sepeda": lambda: kota.sepeda(50, 60, "tomat"), "becak": lambda: asakusa.becak(50, 60), "bianglala": lambda: pelabuhan.bianglala(50, 60),
}


def ekspor_model(nama):
    r.siap()
    r.TINGGI = None
    kota.bahan_kota(), taman.bahan_taman()
    if nama == "rokok":
        import ruang
        ruang.bahan_ruang() if hasattr(ruang, "bahan_ruang") else None
    MODEL[nama]()
    V, F, W, T = gabung([o for o in bpy.data.objects if o.type in ("MESH", "FONT")])
    x, y = r.dunia(50, 60, 0)
    V = V - np.array([x, y, 0])
    T = np.where(T == 0, 128, T)   # kendaraan tidak bersalju
    tulis_bin(os.path.join(KE, "m-" + nama + ".bin"), V, F, W, T, oklusi(V, F, 24, 4))
    print(nama, V.min(0).round(1), V.max(0).round(1))


if __name__ == "__main__":
    ASLI = (fuji.angsa, taman.korsel, taman.tulip_cup, taman.roket_putar, taman.perahu)
    if sys.argv[1] == "peta":
        kosongkan(fuji, "angsa"), kosongkan(taman, "korsel", "tulip_cup", "roket_putar", "perahu"), rel_tanpa_kereta()
    for n in sys.argv[2:]:
        (ekspor_peta if sys.argv[1] == "peta" else ekspor_model)(n)
