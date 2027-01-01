"""Model peta, ruangan, kendaraan, dan monster Dunia untuk Three.js (mode 3D js/main-jalan.js dan mini game js/main-*.js).
python ekspor3d.py peta <nama> [...]    -> <nama>.bin (geometri + AO per titik), <nama>-daun.bin (helai daun), <nama>-hias.bin (hiasan musim dingin, kalau ada), <nama>-tanah.bin, <nama>-tanah-<musim>.webp
python ekspor3d.py ruang <nama> [...]   -> r-<nama>.bin (isi ruangan) dan r-<nama>-tutup.bin (dinding depan + langit-langit, disembunyikan saat dilihat dari atas)
python ekspor3d.py model <nama> [...]   -> m-<nama>.bin (satu benda di titik asal); bos <nama|semua> -> m-bos-<nama>.bin
Isi .bin (gzip): u32 panjang JSON, JSON {titik, segi, skala}, posisi int16x3, normal int8x3 + 0, warna sRGB u8x3 + tanda (0 = biasa, 6 x nomor JENIS = tumbuhan yang warnanya ikut musim, 128 = tanpa salju, 132 = kaca jendela berlangit, 255 = menyala), segitiga u32.
Daun: JSON {n, skala}, lalu per helai int16x3 pusat, u8 ukuran x 32, int8x3 arah keluar tajuk, u8 nomor JENIS, u8 terang.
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
import ruang
import sendagi as kota
import taman
from padat import padatkan

KE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "dunia", "3d")
SKALA = 64   # langkah int16 per satuan
JENIS = ("", "sakura", "sakuram", "momiji", "ginkgo", "daun", "daunm", "matsu", "umemerah", "umeputih", "rumput")   # nomor tumbuhan; warnanya per musim ada di js/main-mesin.js
MUSIM = ("semi", "panas", "gugur", "dingin")
MAKS_DAUN = 26000   # helai gambar daun per peta
DAUN, TUMBUH = [], False   # TUMBUH: tumbuhan memakai nomor jenis (peta luar)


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


def rekam_daun():
    """helai daun kecil diganti gambar serumpun daun yang selalu menghadap kamera; letak benda lain (angka acak) tidak berubah"""
    asli = r.G.daun

    def daun(s, m, pusat, jari, n, ukuran, pipih=.75):
        lama = s.isi.get(m)
        a = (len(lama[0]), len(lama[1])) if lama else (0, 0)
        asli(s, m, pusat, jari, n, ukuran, pipih)
        if not TUMBUH or m not in JENIS:
            return
        V, F = s.isi[m]
        del V[a[0]:], F[a[1]:]
        if not V:
            del s.isi[m]
        DAUN.append((JENIS.index(m), np.asarray(pusat, float).copy(), np.asarray(jari, float).copy(), n, ukuran, pipih, np.array(s.M)))
    r.G.daun = daun


def ringankan():
    """isi ruangan penuh barang kecil: bola dan pipa yang kecil cukup memakai sedikit sisi (angka acaknya tetap sama)"""
    bola, pipa = r.G.gumpal, r.G.tabung
    sisi = lambda ukuran, n: min(n, max(4, int(5 + ukuran * 7)))

    def gumpal(s, m, x, y, z, jari, pipih=.7, kasar=.18, n=9):
        bola(s, m, x, y, z, jari, pipih, kasar, sisi(jari * s.M.col[0].length / 2, n) if jari < 2 else n)

    def tabung(s, m, titik, jari, n=8):
        pipa(s, m, titik, jari, sisi((max(jari) if hasattr(jari, "__len__") else jari) * s.M.col[0].length, n) if n > 5 else n)
    r.G.gumpal, r.G.tabung = gumpal, tabung


def tulis_daun(path, naungan):
    """naungan(titik, arah) -> terang 0..1"""
    rg = np.random.default_rng(4)
    tugas = []
    for j, pusat, jari, n, ukuran, pipih, M in DAUN:
        k = np.linalg.norm(M[:3, 0])
        h = max(.42 * jari.mean(), ukuran * 1.6)   # setengah sisi gambar
        tugas.append((j, pusat, jari, pipih, M, k, h, (jari ** 2).sum() * 4 * math.pi * .62 * 1.25 / (2 * h) ** 2 * min(1, n * ukuran ** 2 * 1.4 / (jari ** 2).sum() / 4)))
    total = sum(t[-1] for t in tugas)
    susut = min(1, MAKS_DAUN / max(1, total))
    P, N, U, J = [], [], [], []
    for j, pusat, jari, pipih, M, k, h, n in tugas:
        n = max(3, round(n * susut))
        i = rg.choice(len(pusat), n, p=jari ** 2 / (jari ** 2).sum())
        a = rg.normal(size=(n, 3))
        a /= np.linalg.norm(a, axis=1)[:, None]
        p = pusat[i] + a * (jari[i] * rg.uniform(.7, .92, n))[:, None] * [1, 1, pipih]
        luar = a * .75 + (p - pusat.mean(0)) / (np.abs(pusat - pusat.mean(0)).max() + jari.max()) * .6 + [0, 0, .12]   # arah keluar dari seluruh tajuk: cahayanya halus
        P.append(p @ M[:3, :3].T + M[:3, 3])
        a = luar @ M[:3, :3].T
        N.append(a / np.linalg.norm(a, axis=1)[:, None])
        U.append(h * k * susut ** -.4 * rg.uniform(.8, 1.2, n))
        J.append(np.full(n, j))
    if not P:
        return 0
    P, N, U, J = np.concatenate(P), np.concatenate(N), np.concatenate(U), np.concatenate(J)
    T = naungan(P, N)
    o = rg.permutation(len(P))   # acak: mode hemat cukup menggambar sebagian pertama
    P, N, U, J, T = P[o], N[o], U[o], J[o], T[o]
    kep = json.dumps({"n": len(P), "skala": SKALA}).encode()
    kep += b" " * (-len(kep) % 4)
    q = np.clip(np.round(np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1) * SKALA), -32767, 32767).astype("<i2")
    d = np.round(np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1) * 127).astype("i1")
    isi = q.T.tobytes() + np.clip(U * 32, 1, 255).astype("u1").tobytes() + d.T.tobytes() + J.astype("u1").tobytes() + np.round(np.clip(T, 0, 1) * 255).astype("u1").tobytes()
    with open(path, "wb") as f:
        f.write(gzip.compress(struct.pack("<I", len(kep)) + kep + isi, 9, mtime=0))
    print(os.path.basename(path), len(P), "daun", os.path.getsize(path) // 1024, "KB", flush=True)
    return len(P)


def rekam_tanah():
    """simpan lukisan tanah supaya bisa dicat ulang per musim"""
    asli = r.Tanah.bangun

    def bangun(s, *a, **k):
        r.Tanah.akhir = s
        return asli(s, *a, **k)
    r.Tanah.bangun = bangun


def cat_tanah(nama, musim):
    t, w, h, m, sl = r.Tanah.akhir, r.RW, r.RH, r.MUSIM, r.SALJU
    s = r.Tanah(t.dasar)
    s.__dict__.update({k: v for k, v in t.__dict__.items() if k != "m"})
    r.RW, r.RH = 2048, 1152
    s.m = {k: v.resize((2048, 1152), Image.LANCZOS) for k, v in t.m.items()}
    for q in musim:
        r.MUSIM, r.SALJU = q, q == "dingin"
        Image.fromarray((srgb(s.lukis()[0]) * 255).astype("u1")).save(os.path.join(KE, f"{nama}-tanah-{q}.webp"), quality=80, method=6)
    r.RW, r.RH, r.MUSIM, r.SALJU = w, h, m, sl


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
    return tuple(c[:3]), 255 if nyala else 132 if m.name == "langit" else 128 if m.name in ("air", "airpanas", "kacabening") else 0


def srgb(c):
    c = np.clip(np.asarray(c, float), 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def gabung(ambil):
    """semua mesh jadi satu, salju & modifier sudah diterapkan"""
    for o in ambil:   # huruf: cukup satu sisi dengan lengkung sederhana (huruf timbul memakan separuh jala ruangan toko)
        if o.type == "FONT" and o.data.extrude:
            besar = o.data.size * o.matrix_world.col[0].length
            o.matrix_world = o.matrix_world @ r.Matrix.Translation((0, 0, o.data.extrude))
            o.data.extrude, o.data.resolution_u = 0, 1 if besar < 2 else 2 if besar < 5 else 4
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    V, F, W, T, n = [], [], [], [], 0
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
        if TUMBUH:
            bh = [((1, 1, 1), JENIS.index(s.material.name) * 6) if s.material and s.material.name in JENIS else b for s, b in zip(o.material_slots, bh)] or bh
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


def tulis_bin(path, V, F, W, T, ao=None, halus=42, kep=None):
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
        f.write(padatkan({"titik": len(i), "segi": len(idx) // 3, "skala": SKALA, **(kep or {})}, P[i], Nn[i], C[i], idx))
    print(os.path.basename(path), len(i), "titik", len(idx) // 3, "segi", os.path.getsize(path) // 1024, "KB", flush=True)


def jala(o):
    return o.type in ("MESH", "FONT") and o.data.name.split(".")[0] not in ("air", "tanah")


NATAL = set()   # benda hiasan Natal & salju (taman.natal): hanya tampil di musim dingin


def catat_natal():
    import taman
    if getattr(taman.natal, "dicatat", False):
        return
    asli = taman.natal

    def natal(*a, **k):
        lama = {o.name for o in bpy.data.objects}
        asli(*a, **k)
        NATAL.update(o.name for o in bpy.data.objects if o.name not in lama)
    natal.dicatat = True
    taman.natal = natal


def ekspor_peta(nama):
    global TUMBUH
    r.siap()
    catat_natal()
    NATAL.clear()
    r.TINGGI, r.BULAT, TUMBUH = None, 0, True
    DAUN.clear()
    r.SALJU = nama in ("sendagi", "halaman")   # hanya memunculkan boneka saljunya; tanah dicat ulang per musim
    if nama == "tokyo":   # Tokyo utuh (peta layar awal): terbang dan berlayar
        import tokyo_peta
        tokyo_peta.SALJU = False
        tokyo_peta.tokyo()
    else:
        peta.PETA_FUNGSI[nama]()
    tanah = bpy.data.objects["tanah"]
    os.makedirs(KE, exist_ok=True)
    cat_tanah(nama, ("semi",) if nama == "arena" else MUSIM)
    # jala tanah 960x560 -> 193x113
    v = np.empty(len(tanah.data.vertices) * 3)
    tanah.data.vertices.foreach_get("co", v)
    v = v.reshape(560, 960, 3)
    iy, ix = np.round(np.linspace(0, 559, 113)).astype(int), np.round(np.linspace(0, 959, 193)).astype(int)
    g = v[np.ix_(iy, ix)]
    q = np.arange(113 * 193).reshape(113, 193)
    Ft = np.concatenate([np.stack([q[1:, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 3), np.stack([q[1:, :-1], q[:-1, 1:], q[:-1, :-1]], -1).reshape(-1, 3)])
    Vt = g.reshape(-1, 3)
    benda = [o for o in bpy.data.objects if jala(o)]
    hias = [o for o in benda if o.name in NATAL]
    if r.SALJU:   # boneka & gundukan salju: grup yang memuat bahan salju
        grup = {round(o.color[0] * 255) for o in benda if o.data.name.split(".")[0] == "salju"}
        hias += [o for o in benda if round(o.color[0] * 255) in grup and o.name not in NATAL]
    if hias:
        benda = [o for o in benda if o not in hias]
        a = gabung(hias)
        tulis_bin(os.path.join(KE, nama + "-hias.bin"), *a[:3], np.where(a[3] == 0, 128, a[3]), oklusi(*a[:2]))
    V, F, W, T = gabung(benda)
    Va, Fa = np.concatenate([V, Vt]), np.concatenate([F, Ft + len(V)])
    ao = oklusi(Va, Fa)
    tulis_bin(os.path.join(KE, nama + ".bin"), V, F, W, T, ao[:len(V)])
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    pohon = BVHTree.FromPolygons(Va.tolist(), Fa.tolist())

    def naungan(P, N):
        bawah = np.array([pohon.ray_cast(Vector(p + n * .4), Vector((0, 0, 1)), 9)[3] or 9 for p, n in zip(P, N)])
        return (.62 + .38 * np.clip(N[:, 2] * .5 + .5, 0, 1)) * (.72 + .28 * bawah / 9)
    tulis_daun(os.path.join(KE, nama + "-daun.bin"), naungan)
    # tanah: tinggi & AO sebagai berkas kecil; uv = persen gambar
    kep = json.dumps({"nx": 193, "ny": 113, "daun": bool(DAUN), "hias": bool(hias), "tetap": nama == "arena"}).encode()
    kep += b" " * (-len(kep) % 4)
    T4 = np.zeros((len(Vt), 4), "<i2")
    T4[:, 0], T4[:, 1], T4[:, 2] = np.round(np.clip(Vt[:, 0] * SKALA, -32767, 32767)), np.round(Vt[:, 2] * SKALA), np.round(np.clip(-Vt[:, 1] * SKALA, -32767, 32767))
    T4[:, 3] = np.round(ao[len(V):] * 1000)
    with open(os.path.join(KE, nama + "-tanah.bin"), "wb") as f:
        f.write(gzip.compress(struct.pack("<I", len(kep)) + kep + T4.tobytes(), 9, mtime=0))


def ekspor_ruang(nama):
    """ruangan: hanya bagian dalam dinding; dinding depan dan langit-langit dibuat di sini karena di gambar 2D tidak ada"""
    global TUMBUH
    r.siap()
    r.TINGGI, TUMBUH = None, False
    isi, asli = {}, ruang.cangkang

    def cangkang(*a):
        isi["a"] = a
        asli(*a)
    for m in list(sys.modules.values()):
        if getattr(m, "cangkang", None) is asli:
            m.cangkang = cangkang
    peta.PETA_FUNGSI[nama]()
    for m in list(sys.modules.values()):
        if getattr(m, "cangkang", None) is cangkang:
            m.cangkang = asli
    w, y0, y1, h, lantai, dinding, lis, pintu, _ = isi["a"]
    for o in bpy.data.objects:
        o.modifiers.clear() if o.type == "MESH" else None
    ys = (y0 - 1.2) * ruang.K + ruang.GESER * ruang.K
    bpy.context.view_layer.update()
    dalam = [o for o in bpy.data.objects if jala(o) and not o.get("luar") and max((o.matrix_world @ r.Vector(c))[1] for c in o.bound_box) > ys]
    lama = set(bpy.data.objects)
    H = h - .1
    g = r.G(*ruang.P(0, 0), ruang.SUDUT, ruang.K, "solid")
    l = w / 2 - pintu
    for s in (-1, 1):
        x = s * (pintu + l / 2)
        g.kotak(dinding, x, y0 - .5, 0, l, .8, h), g.kotak(lis, x, y0 + .02, 0, l, .3, .7)
        if lantai == "kayu":
            g.kotak("kayumuda", x, y0 - .06, .7, l, .16, 2.2), g.kotak("kayutua", x, y0 + .02, 2.9, l, .3, .24)
        else:
            g.kotak(lis, x, y0 + .02, 3.2, l, .24, .22)
        g.kotak("kayutua", s * (pintu + .15), y0 - .1, 0, .5, 1.1, 7.6)
        for u in ((.5,) if l < 20 else (.3, .72)):   # jendela
            a = s * (pintu + l * u)
            g.kotak("nasi", a, y0, 3.9, 6.6, .3, 4.4), g.kotak("langit", a, y0 + .1, 4.2, 6, .2, 3.8), g.kotak("nasi", a, y0 + .16, 4.2, .24, .2, 3.8), g.kotak("nasi", a, y0 + .16, 6, 6, .2, .2)
        g.kotak("kayumuda", s * pintu / 2, y0 - .3, 0, pintu, .3, 7.4), g.kotak("langit", s * pintu / 2, y0 - .14, 1.1, pintu - .9, .1, 5.8), g.kotak("kayumuda", s * pintu / 2, y0 - .06, 3.6, pintu - .5, .1, .3), g.kotak("kayutua", s * .4, y0 + .02, 2.9, .14, .16, 1.5)
    g.kotak(dinding, 0, y0 - .5, 7.4, pintu * 2, .8, h - 7.4), g.kotak("kayutua", 0, y0 - .1, 7.4, pintu * 2 + 1, 1.1, .5), g.kotak(lis, 0, y0 + .02, H - .5, w, .3, .5)
    c, d = (y0 + y1) / 2, y1 - y0
    g.kotak("nasi", 0, c, H, w + 2, d + 2, .3)
    if lantai == "kayu":
        for a in np.arange(-w / 2 + 4.5, w / 2, 9):
            g.kotak("kayumuda", a, c, H - .45, .7, d, .5)
    else:
        for a in np.arange(-w / 2 + 6, w / 2, 6):
            g.kotak("garisdinding", a, c, H - .04, .1, d, .06)
    for a in np.arange(-w / 2 + 9, w / 2 - 4, 9):
        for q in (y0 + d * .27, y0 + d * .73):
            g.kotak("nasi", a, q, H - .22, 4.2, 1.5, .24), g.kotak("strip", a, q, H - .28, 3.8, 1.1, .1)
    g.selesai()
    for o in bpy.data.objects:
        o.modifiers.clear() if o.type == "MESH" else None
    bpy.context.view_layer.update()
    tutup = [o for o in bpy.data.objects if o not in lama]
    A, B = gabung(dalam), gabung(tutup)
    ao = oklusi(np.concatenate([A[0], B[0]]), np.concatenate([A[1], B[1] + len(A[0])]), 20, 6)
    ao = .3 + .7 * ao   # ruangan tertutup: sudutnya tidak perlu segelap di luar
    K, G = ruang.K, ruang.GESER * ruang.K
    kotak = [-w / 2 * K, w / 2 * K, -(y1 * K + G), -(y0 * K + G), h * K]   # x0, x1, z0 (belakang), z1 (depan), tinggi; sumbu three.js
    tanpa = lambda t: np.where(t == 0, 128, t)
    tulis_bin(os.path.join(KE, f"r-{nama}.bin"), *A[:3], tanpa(A[3]), ao[:len(A[0])], kep={"ruang": [round(v, 2) for v in kotak]})
    tulis_bin(os.path.join(KE, f"r-{nama}-tutup.bin"), *B[:3], tanpa(B[3]), ao[len(A[0]):])


def ekspor_bos(nama):
    import bos
    for n in bos.BOS if nama == "semua" else [nama]:
        r.siap()
        r.TINGGI = None
        bos.HALUS = .5
        bos.warna()
        f = bos.BOS[n]()
        f.k.selesai(), f.h.selesai()
        V, F, W, T = gabung([o for o in bpy.data.objects if jala(o)])
        x, y = r.dunia(50, 50, 0)
        V = V - np.array([x, y, 0])
        tulis_bin(os.path.join(KE, f"m-bos-{n}.bin"), V, F, W, np.where(T == 0, 128, T), oklusi(V, F, 24, 4), kep={"tinggi": round(float(V[:, 2].max()), 2)})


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
    r.TINGGI, r.BULAT = None, 0
    kota.bahan_kota(), taman.bahan_taman()
    if nama == "rokok":
        ruang.bahan_ruang()
    MODEL[nama]()
    V, F, W, T = gabung([o for o in bpy.data.objects if o.type in ("MESH", "FONT")])
    x, y = r.dunia(50, 60, 0)
    V = V - np.array([x, y, 0])
    T = np.where(T == 0, 128, T)   # kendaraan tidak bersalju
    tulis_bin(os.path.join(KE, "m-" + nama + ".bin"), V, F, W, T, oklusi(V, F, 24, 4))
    print(nama, V.min(0).round(1), V.max(0).round(1))


if __name__ == "__main__":
    ASLI = (fuji.angsa, taman.korsel, taman.tulip_cup, taman.roket_putar, taman.perahu)
    rekam_daun(), rekam_tanah()
    if sys.argv[1] == "ruang":
        ringankan()
    if sys.argv[1] == "peta":
        kosongkan(fuji, "angsa"), kosongkan(taman, "korsel", "tulip_cup", "roket_putar", "perahu"), rel_tanpa_kereta()
    for n in sys.argv[2:]:
        {"peta": ekspor_peta, "ruang": ekspor_ruang, "model": ekspor_model, "bos": ekspor_bos}[sys.argv[1]](n)
