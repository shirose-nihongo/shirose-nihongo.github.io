"""Akihabara malam hari: Chuo-dori memanjang ke +y, jembatan rel melintang di y=46..54.
Badan jalan |x| < JALAN, trotoar sampai |x| = MUKA (muka gedung)."""
import math
import random

from kit import *

JALAN, MUKA = 5.0, 8.0
LT = 3.9  # tinggi lantai dasar
TK = 3.1  # tinggi lantai berikutnya
PI = math.pi

PUTIH, HITAM, MERAH, KUNING, CYAN, MAGENTA, HIJAU, BIRU, ORANYE = (
    "#fff6e8", "#14141c", "#d8182c", "#ffc81e", "#25d3ee", "#f0359a", "#19b86a", "#1f57d6", "#ff7a1c")
WARNA = [MERAH, KUNING, CYAN, MAGENTA, HIJAU, BIRU, ORANYE, "#f4f0e6", "#8a5cf0"]


# ---------- material khusus ----------
def aspal():
    """Aspal basah: kekasaran berubah pelan supaya pantulan neon pecah seperti genangan."""
    m = bpy.data.materials.new("aspal")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    co, n1, n2, r, bump = (nt.nodes.new("ShaderNode" + t) for t in ("TexCoord", "TexNoise", "TexNoise", "MapRange", "Bump"))
    n1.inputs["Scale"].default_value, n2.inputs["Scale"].default_value = 0.45, 9
    r.inputs["From Min"].default_value, r.inputs["From Max"].default_value = 0.4, 0.62
    r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = 0.13, 0.32
    bump.inputs["Strength"].default_value, bump.inputs["Distance"].default_value = 0.12, 0.03
    b.inputs["Base Color"].default_value = rgba("#2b2d39")
    b.inputs["Specular IOR Level"].default_value = 0.8
    for a, c in ((co.outputs["Object"], n1.inputs["Vector"]), (co.outputs["Object"], n2.inputs["Vector"]), (n1.outputs[0], r.inputs["Value"]),
                 (r.outputs[0], b.inputs["Roughness"]), (n2.outputs[0], bump.inputs["Height"]), (bump.outputs[0], b.inputs["Normal"])):
        nt.links.new(a, c)
    return m


def ubin(color, w=0.6, h=0.3):
    """Dinding berubin/bata: garis nat halus dan sedikit beda warna per keping."""
    m = bpy.data.materials.new("ubin")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    co, sep, add, com, br = (nt.nodes.new("ShaderNode" + t) for t in ("TexCoord", "SeparateXYZ", "Math", "CombineXYZ", "TexBrick"))
    c = rgba(color)
    br.inputs["Color1"].default_value, br.inputs["Color2"].default_value = c, (*[v * 0.88 for v in c[:3]], 1)
    br.inputs["Mortar"].default_value = (*[v * 0.65 for v in c[:3]], 1)
    br.inputs["Scale"].default_value, br.inputs["Mortar Size"].default_value = 1, 0.018
    br.inputs["Brick Width"].default_value, br.inputs["Row Height"].default_value = w, h
    b.inputs["Roughness"].default_value = 0.55
    for x, y in ((co.outputs["Object"], sep.inputs[0]), (sep.outputs[0], add.inputs[0]), (sep.outputs[1], add.inputs[1]), (add.outputs[0], com.inputs[0]),
                 (sep.outputs[2], com.inputs[1]), (com.outputs[0], br.inputs["Vector"]), (br.outputs[0], b.inputs["Base Color"])):
        nt.links.new(x, y)
    return m


def kedip(color, lo, hi, fase, laju=0.26):
    """Lampu yang berkedip bergantian (bohlam papan nama)."""
    m = mat(color, 0.41 + fase / 1000, emit=hi)
    d = m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].driver_add("default_value").driver
    d.type, d.expression = "SCRIPTED", f"{hi} if sin(frame*{laju}+{fase}) > 0 else {lo}"
    return m


# ---------- gambar papan iklan (bentuk sederhana, orisinal) ----------
def bintang(b, x, z, r, m, y, n=5, dalam=0.45, rot=0.0):
    pts = [(x + (r if i % 2 == 0 else r * dalam) * math.sin(rot + PI * i / n), y, z + (r if i % 2 == 0 else r * dalam) * math.cos(rot + PI * i / n)) for i in range(2 * n)]
    b.poly([(x, y, z)] + pts, [(0, i + 1, (i + 1) % (2 * n) + 1) for i in range(2 * n)], m)


def gambar(jenis, loc, w, h, bg, rz=0.0, parent=None, glow=0.75):
    """Papan iklan bergambar menghadap -y lokal."""
    b = Build()
    k = min(w, h)
    b.box((0, 0, 0), (w, 0.3, h), mat(bg, 0.5, emit=glow * 0.7))
    rangka = mat("#e8e8f0", 0.4, emit=0.5)
    for s in (-1, 1):
        b.box((s * w / 2, -0.02, 0), (0.09, 0.42, h + 0.09), rangka)
        b.box((0, -0.02, s * h / 2), (w, 0.42, 0.09), rangka)
    c = lambda col, g=1.0: mat(col, 0.5, emit=glow * g)
    lap = [-0.16]

    def y():
        lap[0] -= 0.012
        return lap[0]

    def disk(x, z, r, m, sx=1.0, sz=1.0):
        yy = y()
        pts = [(x + r * sx * math.cos(a * PI / 16), yy, z + r * sz * math.sin(a * PI / 16)) for a in range(32)]
        b.poly(pts, [tuple(range(32))], m)

    def seg(pts, m):
        yy = y()
        b.poly([(px, yy, pz) for px, pz in pts], [tuple(range(len(pts)))], m)

    # sinar latar: warna dasar yang dimudakan
    muda = "#" + "".join(f"{int(int(bg[i:i + 2], 16) * 0.72 + 255 * 0.28):02x}" for i in (1, 3, 5))
    yy = y()
    for i in range(0, 16, 2):
        a0, a1 = i * PI / 8, (i + 1) * PI / 8
        R = k * 0.49
        b.poly([(0, yy, 0), (R * math.cos(a0), yy, R * math.sin(a0)), (R * math.cos(a1), yy, R * math.sin(a1))], [(0, 1, 2)], c(muda, 0.75) if jenis != "gadis" else c("#ffe27a", 0.9))
    if jenis == "kucing":
        for s in (-1, 1):
            seg([(s * k * 0.33, k * 0.05), (s * k * 0.31, k * 0.42), (s * k * 0.06, k * 0.25)], c("#fff4e0"))
            seg([(s * k * 0.28, k * 0.14), (s * k * 0.275, k * 0.34), (s * k * 0.13, k * 0.24)], c("#ff8fb0"))
        disk(0, 0, k * 0.36, c("#fff4e0"), 1, 0.86)
        for s in (-1, 1):
            disk(s * k * 0.15, k * 0.02, k * 0.06, mat(HITAM, 0.3), 0.85, 1.25)
            disk(s * k * 0.15 + k * 0.02, k * 0.055, k * 0.02, c("#ffffff", 1.6))
            disk(s * k * 0.24, -k * 0.1, k * 0.045, c("#ff8fb0"), 1.3, 0.8)
            for d in (-0.05, 0.03):
                seg([(s * k * 0.3, -k * 0.05 + d * k), (s * k * 0.44, -k * 0.04 + 2 * d * k), (s * k * 0.44, -k * 0.055 + 2 * d * k), (s * k * 0.3, -k * 0.065 + d * k)], mat(HITAM, 0.3))
        disk(0, -k * 0.07, k * 0.026, c("#ff6d8d"), 1.4, 0.9)
        for s in (-1, 1):
            disk(s * k * 0.035, -k * 0.125, k * 0.034, mat(HITAM, 0.3), 1, 0.7)
            disk(s * k * 0.035, -k * 0.112, k * 0.034, c("#fff4e0"), 1, 0.7)
    elif jenis == "pad":
        m1, m2 = c("#f3f1ff"), c("#c9c4ea")
        for s in (-1, 1):
            disk(s * k * 0.25, -k * 0.06, k * 0.19, m1, 0.95, 1.25)
        seg([(-k * 0.27, k * 0.16), (k * 0.27, k * 0.16), (k * 0.27, -k * 0.13), (-k * 0.27, -k * 0.13)], m1)
        disk(-k * 0.23, k * 0.01, k * 0.12, m2)
        disk(k * 0.23, k * 0.01, k * 0.12, m2)
        for vx, vz in ((0.085, 0.03), (0.03, 0.085)):
            seg([(-k * 0.23 + sx * k * vx, k * 0.01 + sz * k * vz) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))], mat("#2b2747", 0.4))
        for dx, dz, col in ((0, 0.065, KUNING), (0.065, 0, MERAH), (0, -0.065, CYAN), (-0.065, 0, HIJAU)):
            disk(k * (0.23 + dx), k * (0.01 + dz), k * 0.03, c(col, 1.4))
        for s in (-1, 1):
            disk(s * k * 0.05, -k * 0.03, k * 0.02, mat("#2b2747", 0.4), 1.4, 0.8)
        for i in range(3):
            bintang(b, k * (-0.3 + 0.3 * i), k * (0.32 + 0.05 * (i % 2)), k * 0.065, c(KUNING, 1.5), y(), rot=i)
    elif jenis == "bintang":
        for i, (r, col) in enumerate(((0.46, MAGENTA), (0.35, KUNING), (0.22, "#ffffff"))):
            bintang(b, 0, 0, k * r, c(col, 1.1), y(), rot=0.12 * i)
    elif jenis == "gadis":  # wajah tokoh orisinal, rambut jingga
        rb, rb2, ku = c("#c2542a"), c("#f08a4a", 1.1), c("#ffdcc4")
        z0 = -k * 0.03
        for s in (-1, 1):
            disk(s * k * 0.33, z0 - k * 0.14, k * 0.13, rb, 0.8, 2.0)
        disk(0, z0 + k * 0.05, k * 0.33, rb)
        seg([(-k * 0.2, -k * 0.49), (k * 0.2, -k * 0.49), (k * 0.1, -k * 0.28), (-k * 0.1, -k * 0.28)], c("#ffffff"))
        disk(0, z0 - k * 0.04, k * 0.265, ku, 1, 0.95)
        for s in (-1, 1):
            disk(s * k * 0.115, z0 - k * 0.06, k * 0.062, mat("#2a2140", 0.3), 0.85, 1.3)
            disk(s * k * 0.115, z0 - k * 0.085, k * 0.044, c("#8a4fe0", 1.2), 0.85, 1.0)
            disk(s * k * 0.115 + k * 0.018, z0 - k * 0.025, k * 0.02, c("#ffffff", 1.6))
            disk(s * k * 0.19, z0 - k * 0.15, k * 0.035, c("#ff9aa8"), 1.4, 0.7)
        disk(0, z0 - k * 0.18, k * 0.03, c("#e0405c"), 1.2, 0.8)
        for x0, x1, zz in ((-0.27, -0.09, -0.02), (-0.14, 0.05, 0.03), (0.0, 0.16, 0.02), (0.1, 0.27, -0.03)):
            seg([(k * x0, z0 + k * 0.17), (k * (x0 + x1) / 2, z0 + k * 0.26), (k * x1, z0 + k * 0.17), (k * (x0 + x1) / 2, z0 + k * zz)], rb2)
        for s in (-1, 1):
            disk(s * k * 0.3, z0 + k * 0.27, k * 0.075, c(MAGENTA, 1.2), 1.2, 0.9)
        disk(0, z0 + k * 0.33, k * 0.03, c(KUNING, 1.4))
    elif jenis == "robot":
        ba = c("#e9edf5")
        seg([(-k * 0.02, k * 0.25), (k * 0.02, k * 0.25), (k * 0.02, k * 0.4), (-k * 0.02, k * 0.4)], ba)
        disk(0, k * 0.41, k * 0.045, c(MERAH, 1.5))
        seg([(sx * k * 0.33, k * 0.02 + sz * k * 0.25) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))], ba)
        seg([(sx * k * 0.26, k * 0.04 + sz * k * 0.16) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))], mat("#141a33", 0.3))
        for s in (-1, 1):
            disk(s * k * 0.12, k * 0.06, k * 0.055, c(CYAN, 2))
            disk(s * k * 0.38, k * 0.02, k * 0.06, c(ORANYE), 0.8, 1.4)
        seg([(-k * 0.1, -k * 0.05), (k * 0.1, -k * 0.05), (k * 0.06, -k * 0.09), (-k * 0.06, -k * 0.09)], c(CYAN, 2))
        seg([(-k * 0.24, -k * 0.27), (k * 0.24, -k * 0.27), (k * 0.3, -k * 0.47), (-k * 0.3, -k * 0.47)], c(ORANYE))
    elif jenis == "ramen":
        for i in range(3):
            disk(k * (-0.14 + 0.14 * i), k * 0.33, k * 0.03, c("#ffffff"), 0.8, 2.6)
        disk(0, k * 0.06, k * 0.34, c("#fff4e0"), 1, 0.42)
        disk(0, k * 0.065, k * 0.3, c("#d9862c"), 1, 0.36)
        disk(-k * 0.12, k * 0.09, k * 0.085, c("#ffffff"), 1, 0.75)
        disk(-k * 0.12, k * 0.09, k * 0.045, c(ORANYE, 1.3), 1, 0.75)
        disk(k * 0.12, k * 0.08, k * 0.08, c("#c9785a"), 1, 0.7)
        seg([(k * 0.0, k * 0.12), (k * 0.09, k * 0.27), (k * 0.17, k * 0.24), (k * 0.08, k * 0.1)], mat("#16301f", 0.6))
        seg([(k * 0.34 * math.cos(a), k * 0.05 + k * 0.38 * math.sin(a)) for a in [PI + PI * i / 14 for i in range(15)]], c(MERAH))
        seg([(-k * 0.16, -k * 0.3), (k * 0.16, -k * 0.3), (k * 0.14, -k * 0.36), (-k * 0.14, -k * 0.36)], c("#fff4e0"))
    # isi sisi panjang papan dengan bintik warna supaya tidak kosong
    r = random.Random(jenis + str(w))
    lebar = w > h
    for s in (-1, 1):
        for i in range(5):
            t, u = s * (k / 2 + r.random() * max(0, max(w, h) / 2 - k / 2 - k * 0.09)), (r.random() - 0.5) * k * 0.8
            if max(w, h) - k > k * 0.25:
                disk(*((t, u) if lebar else (u, t)), k * r.uniform(0.03, 0.06), c(r.choice(WARNA), 1.2))
    return b.done("iklan", loc, rz, parent)


# ---------- benda berulang ----------
def mesh_ac():
    b = Build().box((0, -0.22, 0), (0.95, 0.42, 0.7), mat("#d9dbd8", 0.5))
    b.cyl((-0.15, -0.44, 0), 0.27, 0.03, mat("#4a4f58", 0.6), axis="Y", seg=16).cyl((-0.15, -0.465, 0), 0.07, 0.03, mat("#aab0b6"), axis="Y", seg=10)
    for i in range(4):
        b.box((0.33, -0.44, -0.2 + i * 0.13), (0.2, 0.03, 0.05), mat("#8d949c"))
    return b.box((0, -0.2, -0.4), (0.8, 0.4, 0.06), mat("#5b616a")).mesh("ac")


def mesh_vending(col, seed):
    r = random.Random(seed)
    b = Build().box((0, 0, 0.98), (1.05, 0.68, 1.86), mat(col, 0.35, emit=0.12)).box((0, 0, 0.03), (0.95, 0.6, 0.06), mat(HITAM))
    b.box((0, -0.345, 1.3), (0.9, 0.03, 0.98), mat("#eaf6ff", 0.3, emit=1.5))
    for baris in range(3):
        for i in range(6):
            x, z = -0.36 + i * 0.145, 0.96 + baris * 0.31
            m = mat(r.choice(WARNA), 0.4, emit=0.25)
            b.cyl((x, -0.385, z), 0.045, 0.16, m, seg=10).cyl((x, -0.385, z + 0.1), 0.022, 0.05, mat("#f4f4f4"), seg=8)
            b.box((x, -0.375, z - 0.12), (0.09, 0.03, 0.03), mat(r.choice([MERAH, BIRU]), 0.4, emit=0.9))
    b.box((0.02, -0.35, 0.36), (0.7, 0.03, 0.2), mat("#22252d")).box((0.36, -0.35, 0.66), (0.16, 0.03, 0.16), mat("#c9ccd2", 0.3, 0.6))
    return b.mesh("mesin_minuman")


def mesh_capit(col, neon, seed):
    """Mesin capit: bodi, kotak pajangan terbuka, boneka, capit. Menghadap -y."""
    r = random.Random(seed)
    m, n = mat(col, 0.35, emit=0.25), mat(neon, 0.4, emit=2.2)
    b = Build().box((0, 0, 0.45), (1.3, 1.1, 0.9), m).box((0, -0.62, 0.8), (1.2, 0.28, 0.1), mat("#f5f0f7", 0.3), rx=0.25)
    b.box((0, 0.5, 1.45), (1.24, 0.06, 1.1), mat("#cfeaff", 0.4, emit=0.9)).box((0, 0, 0.93), (1.24, 1.0, 0.06), mat("#ffffff", 0.4, emit=0.5))
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.box((sx * 0.62, sy * 0.52, 1.5), (0.06, 0.06, 1.2), n)
    b.box((0, 0, 2.27), (1.34, 1.14, 0.36), m).box((0, -0.585, 2.27), (1.1, 0.03, 0.22), mat("#fff3c0", 0.4, emit=1.3)).box((0, 0, 2.06), (1.2, 1.0, 0.04), mat("#ffffff", emit=2.2))
    for i in range(3):
        bintang(b, -0.35 + i * 0.35, 2.27, 0.1, mat(MERAH, 0.4, emit=0.8), -0.61)
    for i in range(17):  # boneka kepala kucing
        x, y, z = r.uniform(-0.45, 0.45), r.uniform(-0.38, 0.35), 1.06 + (0.2 if i > 10 else 0)
        c = mat(r.choice([MAGENTA, KUNING, CYAN, "#fff4e0", ORANYE, "#8a5cf0"]), 0.8, emit=0.15)
        b.ball((x, y, z), 0.145, c, seg=10)
        for s in (-1, 1):
            b.cyl((x + s * 0.08, y, z + 0.13), 0.045, 0.1, c, 0.0, seg=6)
            b.ball((x + s * 0.05, y - 0.135, z + 0.02), 0.018, mat(HITAM), seg=6)
    besi = mat("#d5d9e0", 0.25, 0.8)
    b.cyl((0.1, 0, 1.87), 0.02, 0.36, besi, seg=8).cyl((0.1, 0, 1.68), 0.09, 0.09, besi, seg=12)
    for a in (0.3, 2.4, 4.5):
        b.box((0.1 + 0.1 * math.cos(a), 0.1 * math.sin(a), 1.57), (0.03, 0.03, 0.2), besi, rz=a)
    b.cyl((-0.3, -0.66, 0.94), 0.018, 0.16, besi, seg=8).ball((-0.3, -0.66, 1.04), 0.05, mat(MERAH, 0.3, emit=0.5), seg=10)
    b.cyl((0.15, -0.64, 0.88), 0.07, 0.06, mat(KUNING, 0.3, emit=1.5), seg=14).box((0.3, -0.56, 0.38), (0.42, 0.04, 0.36), mat("#2a1c33", 0.3))
    return b.mesh("mesin_capit")


def prisma(b, prof, x0, x1, m):
    """Profil (y, z) ditarik sepanjang x."""
    n = len(prof)
    pts = [(x0, *p) for p in prof] + [(x1, *p) for p in prof]
    b.poly(pts, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], m)


def mobil(col, taksi=True):
    """Mobil mini menghadap -y, 4.2 m; dikembalikan sebagai mesh."""
    b = Build()
    cat, kaca, krom = mat(col, 0.22, 0.1, coat=0.6), mat("#0c1220", 0.08), mat("#c9ced6", 0.2, 0.9)
    prisma(b, [(-2.1, 0.3), (-2.12, 0.75), (-1.95, 0.92), (-1.05, 1.02), (1.95, 1.02), (2.1, 0.85), (2.1, 0.3)], -0.87, 0.87, cat)
    prisma(b, [(-1.1, 1.0), (-0.45, 1.62), (1.35, 1.66), (1.85, 1.0)], -0.76, 0.76, cat)
    prisma(b, [(-0.97, 1.05), (-0.48, 1.52), (-0.44, 1.52), (-0.9, 1.05)], -0.68, 0.68, kaca)  # sisipan, diganti muka di bawah
    b.box((0, -0.8, 1.31), (1.34, 0.03, 0.66), kaca, rx=-0.81)
    b.box((0, 1.63, 1.33), (1.3, 0.03, 0.62), kaca, rx=0.65)
    for s in (-1, 1):
        prisma(b, [(-0.85, 1.07), (-0.38, 1.53), (0.38, 1.55), (0.38, 1.07)], s * 0.755, s * 0.775, kaca)
        prisma(b, [(0.46, 1.07), (0.46, 1.55), (1.27, 1.56), (1.63, 1.07)], s * 0.755, s * 0.775, kaca)
        for y in (-1.3, 1.3):
            b.cyl((s * 0.78, y, 0.33), 0.33, 0.24, mat("#17181c", 0.7), axis="X", seg=20).cyl((s * 0.9, y, 0.33), 0.19, 0.03, krom, axis="X", seg=14)
        b.box((s * 0.62, -2.1, 0.7), (0.36, 0.08, 0.17), mat("#fff3d2", 0.3, emit=3.5)).box((s * 0.66, 2.09, 0.76), (0.3, 0.06, 0.18), mat("#ff0408", 0.3, emit=1.3))
        b.box((s * 0.95, -0.72, 1.08), (0.16, 0.1, 0.13), cat)
    b.box((0, -2.12, 0.5), (0.95, 0.06, 0.2), mat("#20242c", 0.4)).box((0, -2.16, 0.42), (0.36, 0.03, 0.17), mat("#d6f0d8", 0.5, emit=0.3))
    b.box((0, 2.12, 0.5), (0.36, 0.03, 0.17), mat("#d6f0d8", 0.5, emit=0.3))
    if taksi:
        b.box((0, 0.1, 1.74), (0.62, 0.22, 0.17), mat("#ffe9a0", 0.4, emit=2.2)).box((0, -0.88, 1.12), (0.3, 0.05, 0.1), mat(MERAH, emit=2.0))
        for s in (-1, 1):
            b.box((s * 0.875, 0.2, 0.72), (0.02, 3.2, 0.09), mat(KUNING, 0.4, emit=0.25))
    return b.mesh("mobil")


# ---------- gedung ----------
def gedung(sisi, y0, W, H, dinding, seed, bilah=(), papan=(), gambar2=(), toko=None, atap=None, D=13.0, jauh=False, lampu=("#ffd9a0", "#cfe6ff"), ac=None, bingkai="#3a3f4b"):
    """Satu gedung. sisi=-1 kiri, 1 kanan. Lokal: x sepanjang muka, -y ke arah jalan.
    bilah = papan menonjol yang menghadap kamera: (teks, lebar, tinggi, z, jarak dari ujung dekat, bg, fg)
    papan = papan rata muka: (teks, x, z, w, h, bg, fg, tegak); gambar2 = (jenis, x, z, w, h, bg)."""
    r = random.Random(seed)
    rz = -sisi * PI / 2
    dekat = sisi  # tanda x lokal di ujung yang dekat kamera
    g = empty((sisi * MUKA, y0 + W / 2, 0), rz)
    dd, bk, gl = ubin(dinding), mat(bingkai, 0.5), mat("#2a3350", 0.12)
    kc = [mat(c, 0.35, emit=e) for c in lampu for e in (0.55, 0.95)] + [gl]
    b = Build()
    b.box((0, D / 2, (LT + H) / 2), (W, D, H - LT), dd)
    b.box((0, D / 2 + 1.5, LT / 2), (W, D - 3, LT), mat("#e9e2d6", 0.7))
    for s in (-1, 1):
        b.box((s * (W / 2 - 0.2), 1.5, LT / 2), (0.4, 3, LT), dd)
    # lantai dasar: toko terang dengan rak
    b.box((0, 1.4, LT - 0.06), (W - 0.8, 2.6, 0.1), mat("#fff1d6" if r.random() < 0.6 else "#e6f3ff", 0.5, emit=2.2))
    b.box((0, 1.5, 0.05), (W - 0.8, 3, 0.04), mat("#cfc8bd", 0.25))
    if toko != "game":
        rak = mat("#8c8478", 0.6)
        for lv in range(4):
            z = 0.5 + lv * 0.68
            b.box((0, 2.65, z), (W - 0.9, 0.6, 0.06), rak)
            x = -W / 2 + 0.6
            while x < W / 2 - 0.7:
                w = r.uniform(0.18, 0.5)
                b.box((x + w / 2, 2.6 + r.uniform(-0.05, 0.08), z + 0.03 + 0.24), (w * 0.9, 0.42, r.uniform(0.3, 0.52)), mat(r.choice(WARNA), 0.5, emit=0.18))
                x += w
        x = -W / 2 + 1.1
        while x < W / 2 - 1.1 and not jauh:  # meja obral
            b.box((x, 0.45, 0.42), (1.2, 0.7, 0.72), mat(r.choice([MERAH, BIRU, "#f4f0e6", KUNING]), 0.6))
            for i in range(9):
                b.box((x - 0.44 + (i % 5) * 0.22, 0.3 + (i // 5) * 0.28, 0.86), (0.17, 0.22, r.uniform(0.12, 0.3)), mat(r.choice(WARNA), 0.5, emit=0.18))
            x += 1.75
    # jendela per lantai
    n = max(2, int((W - 0.5) / 1.55))
    dx = (W - 0.5) / n
    lantai = int((H - LT - 1.4) / TK)
    acs = []
    for k in range(lantai):
        z = LT + 1.15 + k * TK + TK / 2
        b.box((0, -0.1, z - TK / 2), (W + 0.06, 0.32, 0.2), bk)
        for i in range(n):
            x = -W / 2 + 0.25 + dx * (i + 0.5)
            b.box((x, -0.03, z), (dx * 0.84, 0.16, 1.9), bk)
            b.box((x, -0.08, z), (dx * 0.74, 0.12, 1.72), r.choice(kc))
            b.box((x, -0.15, z), (0.05, 0.05, 1.72), bk)
            t = r.random()
            if t < 0.35:  # tirai setengah
                h = r.uniform(0.3, 1.0)
                b.box((x, -0.145, z + 0.86 - h / 2), (dx * 0.72, 0.03, h), mat(r.choice(["#e8dcc6", "#9fb0c8", "#c98d72"]), 0.8, emit=0.12))
            elif t < 0.75:  # poster di kaca
                b.box((x + r.choice((-1, 1)) * dx * 0.19, -0.15, z + r.uniform(-0.3, 0.3)), (dx * 0.3, 0.03, r.uniform(0.5, 1.0)), mat(r.choice(WARNA), 0.6, emit=0.4))
            if r.random() < 0.3 and not any(abs(x - q[1]) < q[3] / 2 + 0.6 and abs(z - 1 - q[2]) < q[4] / 2 + 0.6 for q in (*papan, *gambar2)):
                acs.append(((x, -0.2, z - 1.0), 0, 1))
        # sisi samping yang terlihat dari jalan
        for i in range(3):
            yy = 1.6 + i * 2.6
            b.box((dekat * (W / 2 + 0.02), yy, z), (0.12, 1.35, 1.6), bk)
            b.box((dekat * (W / 2 + 0.05), yy, z), (0.12, 1.15, 1.42), r.choice(kc))
        if k % 2 == 0:
            acs.append(((dekat * (W / 2 + 0.02), 2.9, z - 0.7), dekat * PI / 2, 1))
    for i in range(2):  # pipa
        b.cyl((dekat * (W / 2 + 0.1), 0.35 + i * 0.22, (H + LT) / 2), 0.055, H - LT, mat("#8f8a82", 0.5, 0.3), seg=8)
    b.cyl((-dekat * (W / 2 - 0.12), -0.3, (H + LT) / 2), 0.06, H - LT, mat("#77736c", 0.5, 0.3), seg=8)
    # atap
    for s in (-1, 1):
        b.box((s * (W / 2 - 0.1), D / 2, H + 0.4), (0.2, D, 0.8), dd)
    b.box((0, 0.1, H + 0.4), (W, 0.2, 0.8), dd).box((0, -0.05, H + 0.82), (W + 0.2, 0.4, 0.1), bk)
    b.cyl((-dekat * W * 0.25, 4.5, H + 1.7), 0.95, 2.0, mat("#9fb4bd", 0.5), seg=18).cyl((-dekat * W * 0.25, 4.5, H + 2.8), 0.98, 0.25, mat("#7d939c"), 0.3, seg=18)
    b.box((dekat * W * 0.2, 5, H + 0.9), (1.8, 1.4, 1.3), mat("#a9aba6"))
    b.cyl((0, 6, H + 3), 0.05, 6, mat("#c8c8c8", 0.4, 0.5), seg=6).ball((0, 6, H + 6), 0.13, mat("#ff2222", emit=5), seg=8)
    # lengan penyangga papan
    for t, w, h, z, j, bg, fg in bilah:
        x = dekat * (W / 2 - j)
        for s in (-1, 1):
            b.box((x, -0.2 - w * 0.3, z + s * h * 0.36), (0.1, w * 0.6 + 0.3, 0.1), bk)
    b.done("gedung", parent=g)
    if acs:
        for ob in copies(ac, acs):
            ob.parent = g
    for i, (t, w, h, z, j, bg, fg) in enumerate(bilah):
        sign(t, (dekat * (W / 2 - j), -0.28 - w / 2, z), w, h, bg, fg, -rz, vertical=True, glow=0.55 if fg != HITAM else 0.9, fg_glow=0 if fg == HITAM else 1.6, depth=0.34,
             frame=None if fg == HITAM else fg, parent=g, pad=0.13, kind="sans" if seed % 3 == 0 and i else "pop", )
    for t, x, z, w, h, bg, fg, tegak in papan:
        sign(t, (x, -0.42, z), w, h, bg, fg, vertical=tegak, glow=0.55 if fg != HITAM else 0.9, fg_glow=0 if fg == HITAM else 1.6, depth=0.5, parent=g, frame=None if fg == HITAM else fg)
    for jenis, x, z, w, h, bg in gambar2:
        gambar(jenis, (x, -0.36, z), w, h, bg, parent=g)
    if atap:
        jenis, isi, w, h, bg, fg = atap
        y = 1.2 + w / 2
        rb = Build()
        for sx in (-0.4, 0, 0.4):
            rb.box((sx * w, 0.35, 0.2), (0.12, 0.12, h + 2.4), bk).box((sx * w, 1.2, 0), (0.1, 2.0, 0.1), bk, rx=0.9)
        for sz in (-0.45, 0, 0.45):
            rb.box((0, 0.35, sz * h), (w, 0.1, 0.1), bk)
        e = empty((dekat * (W / 2 - 0.6), y, H + 1.4 + h / 2), -rz, g)
        rb.done("rangka", parent=e)
        if jenis:
            gambar(jenis, (0, 0, 0), w, h, bg, parent=e)
        else:
            sign(isi, (0, 0, 0), w, h, bg, fg, glow=0.6, fg_glow=2.2, frame=fg, parent=e)
    return g


def pusat_game(g, W):
    """Muka merah pusat permainan: bukaan lebar, mesin capit, garis lampu."""
    b = Build()
    merah, merah2 = mat("#c4101f", 0.35, emit=0.3), mat("#8e0a18", 0.4, emit=0.18)
    b.box((0, 2.95, 1.9), (W - 0.8, 0.1, 3.6), mat("#ff7fb4", 0.5, emit=0.55))
    for i in range(6):
        b.box((-W / 2 + 1.2 + i * 1.85, 2.88, 2.75), (1.2, 0.06, 1.0), mat([CYAN, KUNING, "#8a5cf0"][i % 3], 0.5, emit=1.1))
    for s in (-1, 1):
        b.box((s * (W / 2 - 0.3), -0.12, 2), (0.6, 0.3, 3.9), merah)
    n = 14
    for i in range(n):  # tenda garis merah putih
        x = -W / 2 + W * (i + 0.5) / n
        b.box((x, -0.55, 3.62), (W / n, 1.25, 0.08), mat("#d5182a", 0.6, emit=0.35) if i % 2 else mat("#fff4ea", 0.6, emit=0.35), rx=0.3)
        b.box((x, -1.14, 3.32), (W / n, 0.05, 0.28), mat("#d5182a", 0.6, emit=0.35) if i % 2 else mat("#fff4ea", 0.6, emit=0.35))
    # panel merah di antara jendela dan garis LED
    for x in (-W / 2 + 0.35, W / 2 - 0.35):
        b.box((x, -0.2, 14), (0.7, 0.36, 19.4), merah)
        b.box((x, -0.4, 14), (0.1, 0.06, 19.2), mat(KUNING, 0.4, emit=2.2))
    for k in range(6):
        b.box((0, -0.22, 8.05 + k * TK), (W, 0.36, 0.62), merah if k % 2 else merah2)
        b.box((0, -0.42, 8.05 + k * TK), (W - 0.8, 0.05, 0.07), mat(MAGENTA if k % 2 else CYAN, 0.4, emit=2.6))
    la, lb = kedip("#ffd76a", 0.4, 4.5, 0.0), kedip("#ffe9a8", 0.4, 4.5, 3.14)
    for i in range(26):
        x = -W / 2 + 0.5 + (W - 1) * i / 25
        for z in (4.12, 6.98):
            b.ball((x, -0.86, z), 0.085, la if i % 2 else lb, seg=8)
    b.done("muka_game", parent=g)
    sign("ゲームセンター", (0, -0.5, 5.55), W - 0.5, 2.6, "#c1101e", "#fff8e6", glow=0.5, fg_glow=1.9, depth=0.6, parent=g, pad=0.12)
    jenis = [mesh_capit(MAGENTA, CYAN, 1), mesh_capit("#ffb81e", MAGENTA, 2), mesh_capit("#23b7e6", KUNING, 3)]
    for i in range(6):
        ob = copies(jenis[i % 3], [((-W / 2 + 1.5 + i * 1.7, 0.75, 0.06), 0, 1)])[0]
        ob.parent = g


# ---------- jalan dan perabot kota ----------
def jalan():
    b = Build()
    b.box((0, 60, -0.1), (2 * JALAN, 200, 0.2), aspal())
    b.done("aspal")
    b = Build()
    pv, kb, cat, kn = ubin("#8d8a92", 0.6, 0.6), mat("#b9b7b4", 0.5), mat("#e9e8e2", 0.35, emit=0.06), mat("#f0b429", 0.5, emit=0.1)
    for s in (-1, 1):
        b.box((s * (JALAN + 45), 60, -0.085), (90, 200, 0.23), pv)
        for a, z in ((-20, -2.4), (6.4, 36.6), (41.4, 160)):  # batu tepi, turun di penyeberangan
            b.box((s * (JALAN - 0.08), (a + z) / 2, 0.03), (0.2, z - a, 0.18), kb)
        b.box((s * (JALAN + 0.55), 62, 0.034), (0.3, 196, 0.012), kn)  # ubin pemandu tunanetra
        b.box((s * (JALAN - 0.45), 60, 0.004), (0.1, 200, 0.008), cat)
    for a, z in ((-2, 6), (37, 41)):
        x = -JALAN + 0.65
        while x < JALAN - 0.4:
            b.box((x + 0.22, (a + z) / 2, 0.004), (0.5, z - a, 0.012), cat)
            x += 1.0
        b.box((JALAN / 2, z + 1.3, 0.004), (JALAN - 0.6, 0.35, 0.01), cat)
        b.box((-JALAN / 2, a - 1.3, 0.004), (JALAN - 0.6, 0.35, 0.01), cat)
    for a, z in ((8, 35), (43, 150)):
        b.box((0, (a + z) / 2, 0.004), (0.14, z - a, 0.01), mat("#f0c040", 0.4, emit=0.08))
        y = a + 1
        while y < z - 3:
            for s in (-1, 1):
                b.box((s * 2.5, y + 1.2, 0.004), (0.12, 2.4, 0.01), cat)
            y += 5
    for x, y in ((-1.2, 10.5), (3.1, 21), (-3.4, 27)):
        b.cyl((x, y, 0.004), 0.36, 0.012, mat("#4a4d55", 0.4, 0.6), seg=20).cyl((x, y, 0.008), 0.28, 0.012, mat("#33363d", 0.5, 0.6), seg=20)
    b.done("jalan")


def perabot():
    tiang, abu = mat("#2f3b46", 0.4, 0.4), mat("#7b8a86", 0.5)
    b = Build()  # lampu jalan
    b.cyl((0, 0, 3.2), 0.075, 6.4, tiang, 0.055, 12).cyl((0, 0, 0.35), 0.14, 0.7, tiang, 0.1, 12)
    b.box((-0.55, 0, 6.35), (1.3, 0.08, 0.08), tiang).box((-1.05, 0, 6.28), (0.75, 0.26, 0.1), tiang).box((-1.05, 0, 6.21), (0.65, 0.2, 0.05), mat("#fff0cf", emit=7))
    lampu = b.mesh("lampu_jalan")
    tempat = [(s * (JALAN + 0.25), y) for s in (-1, 1) for y in (8.6, 20.6, 32.6, 43.4, 60, 74)]
    copies(lampu, [((x, y, 0.03), 0 if x > 0 else PI, 1) for x, y in tempat])
    for i, (x, y) in enumerate(tempat[:4] + tempat[6:10]):  # panji di tiang
        t, bg = (("電気街", MERAH), ("秋葉原", BIRU), ("電気街", "#0f8f55"), ("秋葉原", MAGENTA))[i % 4]
        sign(t, (x + math.copysign(0.42, x), y, 4.6), 0.58, 1.7, bg, PUTIH, vertical=True, glow=0.35, fg_glow=1.5, depth=0.05, pad=0.1)
    # pagar pipa putih
    b = Build()
    pg = mat("#dfe3e6", 0.35, 0.2)
    for i in range(3):
        b.cyl((0, i * 1.3, 0.42), 0.035, 0.84, pg, seg=8)
    b.cyl((0, 1.3, 0.82), 0.035, 2.6, pg, seg=8, axis="Y").cyl((0, 1.3, 0.48), 0.028, 2.6, pg, seg=8, axis="Y")
    copies(b.mesh("pagar"), [((s * (JALAN + 0.2), y, 0.03), 0, 1) for s in (-1, 1) for y in (9.4, 12.6, 17, 22, 25.2, 29) if not (s < 0 and y in (12.6,))])
    # kotak listrik
    b = Build().box((0, 0, 0.65), (0.42, 1.1, 1.25), abu).box((0, 0, 1.3), (0.48, 1.18, 0.06), mat("#66736f"))
    for s in (-1, 1):
        b.box((0, s * 0.27, 0.68), (0.45, 0.48, 1.0), mat("#8a9995", 0.5))
    b.box((0, -0.56, 0.9), (0.2, 0.02, 0.2), mat(KUNING, 0.5, emit=0.3))
    copies(b.mesh("kotak_listrik"), [((s * 5.42, y, 0.03), 0, 1) for s, y in ((1, 16.1), (-1, 28.3), (1, 28.2), (-1, 7.4), (1, 7.2))])
    # mesin minuman, merapat ke pilar antar gedung
    jenis = [mesh_vending(MERAH, 1), mesh_vending("#eef2f6", 2), mesh_vending(BIRU, 3)]
    for i, (s, y) in enumerate(((-1, 8.3), (-1, 21.2), (-1, 22.35), (1, 9.7), (1, 10.8), (1, 17.2), (1, 25.0), (-1, 36.2), (1, 34.2), (1, 35.3))):
        copies(jenis[i % 3], [((s * (MUKA - 0.38), y, 0.03), -s * PI / 2, 1)])
    # panji kain (nobori) di depan toko
    for i, (s, y, t, bg, fg) in enumerate(((1, 13, "大特価", MERAH, PUTIH), (1, 15, "買取", KUNING, HITAM), (1, 20, "新刊", BIRU, PUTIH), (-1, 25.5, "部品", KUNING, HITAM), (-1, 31, "営業中", MERAH, PUTIH), (1, 29.5, "営業中", MERAH, PUTIH))):
        x = s * (MUKA - 0.35)
        Build().cyl((x, y, 1.35), 0.02, 2.7, pg, seg=6).cyl((x, y, 0.08), 0.16, 0.12, abu, seg=12).done("tiang_panji")
        sign(t, (x - s * 0.3, y, 1.75), 0.52, 1.75, bg, fg, vertical=True, glow=0.4, fg_glow=0 if fg == HITAM else 1.2, depth=0.02, pad=0.08)
    # lampu lalu lintas mendatar: hijau kiri, merah kanan
    for s, y in ((1, 6.9), (-1, 36.2)):
        b = Build().cyl((0, 0, 2.9), 0.09, 5.8, tiang, 0.07, 12).box((-s * 1.6, 0, 5.6), (3.2, 0.08, 0.08), tiang).box((-s * 2.7, -0.06, 5.6), (1.35, 0.22, 0.46), mat("#39424a", 0.5))
        for i, (c, e) in enumerate((("#0d3b34", 0), ("#4a3a10", 0), ("#ff2418", 5))):
            b.cyl((-s * 2.7 - 0.42 + i * 0.42, -0.19, 5.6), 0.16, 0.05, mat(c, 0.3, emit=e), axis="Y", seg=18)
            b.box((-s * 2.7 - 0.42 + i * 0.42, -0.3, 5.79), (0.36, 0.26, 0.03), mat("#39424a", 0.5))
        b.box((-s * 0.05, -0.16, 2.7), (0.36, 0.2, 0.74), mat("#39424a", 0.5)).box((-s * 0.05, -0.27, 2.53), (0.26, 0.03, 0.27), mat("#1fe0a0", emit=2.8)).box((-s * 0.05, -0.27, 2.87), (0.26, 0.03, 0.27), mat("#4a1414"))
        b.done("lampu_lalin", (s * 5.3, y, 0))


def jembatan():
    """Jembatan baja hijau, dua jalur; rel di y=48 dan 52."""
    hj, hj2, bt = mat("#2c9a62", 0.42, 0.1, emit=0.05), mat("#1f7a4c", 0.45, 0.1, emit=0.04), ubin("#8b8580", 1.2, 0.6)
    b = Build()
    for y in (46, 54):
        b.box((0, y, 6.8), (100, 0.16, 2.3), hj).box((0, y, 7.98), (100, 0.6, 0.12), hj2).box((0, y, 5.64), (100, 0.6, 0.12), hj2)
        for i in range(83):
            b.box((-49.2 + i * 1.2, y, 6.8), (0.1, 0.5, 2.2), hj2)
        for i in range(60):  # pagar petugas
            b.cyl((-44 + i * 1.5, y, 8.55), 0.03, 1.1, hj, seg=6)
        b.box((0, y, 9.08), (100, 0.06, 0.06), hj).box((0, y, 8.6), (100, 0.05, 0.05), hj)
    b.box((0, 50, 6.6), (100, 8, 0.3), mat("#4b4f52", 0.8))
    for y in (47.3, 48.7, 51.3, 52.7):
        b.box((0, y, 7.6), (100, 0.09, 0.14), mat("#b9b4ac", 0.3, 0.8))
    b.box((0, 48, 7.2), (100, 2.6, 0.7), mat("#5d5650", 0.9)).box((0, 52, 7.2), (100, 2.6, 0.7), mat("#5d5650", 0.9))
    for i in range(9):
        b.box((-8 + i * 2, 50, 6.05), (0.25, 7.6, 0.5), hj2)
        b.box((-7 + i * 1.75, 48 + (i % 2) * 4, 6.38), (0.9, 0.22, 0.06), mat("#ffedc4", emit=5))
    for s in (-1, 1):
        for y in (46.4, 50, 53.6):
            b.cyl((s * 5.7, y, 2.8), 0.24, 5.6, hj, seg=16).cyl((s * 5.7, y, 5.4), 0.24, 0.4, hj2, 0.5, seg=16).box((s * 5.7, y, 0.3), (0.8, 0.8, 0.6), bt)
        b.box((s * 28.5, 50, 2.8), (41, 7.4, 5.6), bt)
        for i in range(6):  # kios terang di bawah viaduk
            b.box((s * (10 + i * 3.2), 46.27, 1.7), (2.4, 0.1, 2.8), mat("#ffd9a0", emit=1.1)).box((s * (10 + i * 3.2), 46.2, 3.6), (2.6, 0.3, 0.6), mat(WARNA[i], 0.5, emit=0.7))
    for x in (-22, -7.6, 7.6, 22):  # tiang listrik kereta
        for y in (46.2, 53.8):
            b.cyl((x, y, 10.8), 0.11, 5.6, hj2, seg=10)
        b.box((x, 50, 13.4), (0.18, 7.8, 0.22), hj2)
        for y in (48, 52):
            b.cyl((x, y, 13.05), 0.05, 0.5, mat("#d8d0c4"), seg=8)
    for y in (48, 52):
        b.cyl((0, y, 12.8), 0.018, 100, mat("#6b6f76"), seg=5, axis="X").cyl((0, y, 12.35), 0.018, 100, mat("#6b6f76"), seg=5, axis="X")
    b.done("jembatan")
    sign("秋葉原電気街", (0, 45.6, 6.82), 9.4, 1.9, "#f4efe2", "#0b5a35", glow=0.7, depth=0.2, frame="#0b5a35", pad=0.13)


def kereta(y, x0, x1, arah):
    """Rangkaian baja dengan garis kuning. x0, x1 = letak kepala di frame 1 dan FRAMES."""
    root = empty((x0, y, 0), 0 if arah > 0 else PI)
    baja, kg, kc, hit = mat("#c8ced4", 0.3, 0.45), mat("#ffcf14", 0.4, emit=0.55), mat("#fff0cc", 0.3, emit=1.5), mat("#14171d", 0.15)
    b, r = Build(), random.Random(y)
    P = 17.0
    for k in range(6):
        c = -P * k - P / 2
        b.box((c, 0, 9.65), (P - 0.35, 2.8, 2.75), baja).box((c, 0, 11.08), (P - 0.5, 2.4, 0.22), mat("#9aa1a8", 0.5))
        b.box((c - P / 2, 0, 9.6), (0.5, 2.2, 2.4), mat("#2a2d33"))
        b.box((c, 0, 8.05), (P - 2, 2.2, 0.5), mat("#33363c", 0.7))
        for dx in (-5, 0, 5):
            b.box((c + dx, 0, 11.35), (2.6, 1.7, 0.4), mat("#b4bac0", 0.5))
        for s in (-1, 1):
            b.box((c, s * 1.41, 8.75), (P - 0.35, 0.03, 0.42), kg).box((c, s * 1.41, 10.86), (P - 0.35, 0.03, 0.16), kg)
            for i in range(4):
                d = c - 6.3 + i * 4.2
                for q in (-0.36, 0.36):
                    b.box((d + q, s * 1.425, 9.75), (0.66, 0.04, 1.85), mat("#dfe4e8", 0.3, 0.3)).box((d + q, s * 1.445, 10.05), (0.44, 0.04, 0.95), kc)
                if i < 3:
                    b.box((d + 2.1, s * 1.42, 10.05), (2.3, 0.04, 1.0), hit).box((d + 2.1, s * 1.44, 10.05), (2.15, 0.04, 0.88), kc)
                    for q in range(r.randint(1, 3)):  # penumpang: kepala dan bahu
                        x, z, m = d + 1.45 + q * 0.6 + r.uniform(-0.15, 0.15), r.uniform(9.9, 10.05), mat(r.choice(["#3a3140", "#5a4038", "#35415c"]), 0.8)
                        b.ball((x, s * 1.465, z), 0.15, m, (1, 0.12, 1.15), 8).box((x, s * 1.465, (z - 0.12 + 9.62) / 2), (0.42, 0.02, z - 0.12 - 9.62), m)
        if k % 2:
            for q in (-0.5, 0.5):
                b.box((c + q, 0, 11.75), (1.35, 0.06, 0.06), mat("#5a5f66"), ry=0.65 if q > 0 else -0.65)
            b.box((c, 0, 12.2), (0.1, 1.6, 0.06), mat("#5a5f66"))
    b.box((0, 0, 9.85), (0.5, 2.7, 2.3), hit).box((0.05, 0, 8.55), (0.5, 2.7, 0.9), baja).box((0.32, 0, 8.75), (0.04, 2.6, 0.4), kg)
    b.box((0.27, 0, 10.72), (0.06, 1.2, 0.26), mat("#ffae2e", emit=2))
    for s in (-1, 1):
        b.box((0.31, s * 0.95, 9.2), (0.06, 0.42, 0.2), mat("#fffbe8", emit=9))
    b.done("kereta", parent=root)
    root.keyframe_insert("location", frame=1)
    root.location.x = x1
    root.keyframe_insert("location", frame=FRAMES)


def cakrawala():
    """Siluet kota jauh dengan jendela menyala supaya horizon tidak kosong."""
    r = random.Random(77)
    b = Build()
    gelap = [mat(c, 0.8, emit=0.22) for c in ("#3a4690", "#54408e", "#345089")]
    nyala = [mat(c, 0.5, emit=e) for c, e in (("#ffd59a", 1.1), ("#cfe4ff", 0.9), ("#ffb56b", 0.8), ("#ff8fc4", 0.8))]
    tempat = [(-7, 96, 11, 24), (5, 98, 13, 31)]
    tempat += [(x + r.uniform(-1, 1), 118 + r.uniform(0, 8), r.uniform(8, 13), r.uniform(26, 52)) for x in range(-55, 56, 11)]
    tempat += [(x, 132, w, h) for x, w, h in ((-14, 9, 44), (-4.5, 8, 36), (13, 10, 40))]
    tempat += [(x + r.uniform(-1, 1), 150, 12, r.uniform(48, 78)) for x in (-38, -19, 3, 22, 40)]
    tempat += [(s * x, 62, 11, r.uniform(16, 30)) for s in (-1, 1) for x in (28, 40, 52)]
    for x, y, w, h in tempat:
        b.box((x, y + 5, h / 2), (w, 10, h), r.choice(gelap))
        for i in range(int(w / 1.7)):
            for k in range(2, int(h / 3)):
                if r.random() < 0.55:
                    b.box((x - w / 2 + 1 + i * 1.7, y - 0.03, k * 3), (0.95, 0.1, 1.3), r.choice(nyala))
        b.ball((x + w * 0.4, y, h + 0.5), 0.3, mat("#ff2a2a", emit=5), seg=8)
    for i in range(9):  # deretan toko di ujung jalan
        b.box((-12 + i * 3, 93, 1.8), (2.6, 1, 3), mat("#ffe0b0" if i % 2 else "#dcecff", emit=1.4)).box((-12 + i * 3, 92.8, 3.9), (2.9, 1.2, 0.8), mat(WARNA[i], 0.5, emit=0.7))
    b.done("cakrawala")
    sign("秋葉原", (5, 95.6, 25), 9, 4, "#1549c4", PUTIH, glow=0.55, fg_glow=1.4, frame=PUTIH)
    sign("免税店", (5, 95.6, 15), 9, 3, MERAH, PUTIH, glow=0.55, fg_glow=1.4)
    sign("ホテル", (-6.5, 93.6, 18), 8, 3.4, KUNING, HITAM, glow=0.8)
    gambar("robot", (5, 95.7, 8.5), 9, 7, "#5a1fb0")
    gambar("gadis", (-6.5, 93.7, 10.5), 9, 8, "#ff9ec6")


# ---------- orang ----------
BAJU = ["#e4483a", "#f2b632", "#3f86d8", "#2fa77c", "#f3efe6", "#e77fae", "#7a5bd0", "#39c0cf", "#f08a3c"]
BAWAH = ["#2c3350", "#4a4038", "#3b3f4a", "#6d7a94", "#5a3f55"]


def orang():
    r = random.Random(5)
    no = [0]

    def ciri():
        no[0] += 1
        i = no[0]
        return dict(top=BAJU[i % len(BAJU)], bottom=r.choice(BAWAH), style=("short", "long", "cap", "bun")[i * 3 % 4 if i % 5 else 1], seed=i,
                    bag=r.choice([None, "#d8443c", "#2c3e6b", "#e9c24a", "#3b8f6a"]), scale=r.uniform(0.94, 1.1))

    # penyeberang: tiap jalur y satu arah dan satu laju, jadi tidak pernah bertabrakan
    for i, (y, arah, mulai, v) in enumerate(((-1.3, 1, (-3.9, -1.5), 0.92), (-0.3, -1, (4.6, 2.2), 0.98), (0.8, 1, (-4.7, -2.7), 1.0), (1.8, -1, (5.0, 3.4, 1.0), 0.9),
                                             (2.9, 1, (-4.4, -1.2), 0.95), (4.0, -1, (4.7, 2.0), 1.0), (5.1, 1, (-4.9, -2.9), 0.95))):
        for x in mulai:
            person([(x, y), (x + arah * v * 9, y)], **ciri())
    for y, arah, mulai in ((37.8, 1, (-7.5, -5.6)), (39.0, -1, (8.2, 6.6)), (40.2, 1, (-8.4,))):  # penyeberangan dekat jembatan
        for x in mulai:
            person([(x, y), (x + arah * 9, y)], **ciri())
    # pejalan trotoar: jalur 6.0 menjauh, 6.9 mendekat
    for s, x, arah, mulai in ((-1, 6.0, 1, (8.5, 13.2)), (-1, 6.9, -1, (23.5, 19.2, 32)), (1, 6.0, 1, (10.5, 24.5)), (1, 6.9, -1, (20, 25.5, 31)),
                               (-1, 6.0, 1, (24.5, 28.5)), (-1, 6.9, -1, (42.5, 46.5)), (1, 6.0, 1, (29, 33.5)), (1, 6.9, -1, (43.8, 47.6))):
        for y in mulai:
            person([(s * x, y), (s * x, y + arah * 9)], **ciri())
    # berdiri: pemain mesin capit (menghadap -x) dan orang menunggu
    person([(-7.72, 11.0)], face=-PI / 2 + 0.1, **ciri())
    person([(-7.72, 14.45)], face=-PI / 2 - 0.1, **ciri())
    person([(-7.75, 15.1)], face=-PI / 2 + 0.3, **ciri())
    person([(7.6, 14)], face=-0.6, **ciri())
    person([(7.6, 27.6)], face=-PI / 2, **ciri())
    p = person([(-7.55, 23.8)], face=0.7, top="#1d1b24", bottom="#1d1b24", hair="#6b3a26", style="long", seed=50)  # pelayan kafe
    b, pt = Build(), mat("#fbf7f2", 0.7)
    b.cyl((0, 0, 0.56), 0.33, 0.3, mat("#1d1b24", 0.8), 0.19, 20).cyl((0, -0.03, 0.57), 0.31, 0.24, pt, 0.19, 20)
    b.box((0, -0.18, 0.86), (0.22, 0.05, 0.3), pt).box((0, -0.03, 1.66), (0.34, 0.07, 0.09), pt).box((0.27, -0.28, 0.72), (0.2, 0.02, 0.28), mat("#ff9cc4", emit=0.4))
    b.done("celemek", parent=p)


def lampu_area(loc, tuju, sx, sy, daya, col):
    l = bpy.data.lights.new("isi", "AREA")
    l.shape, l.size, l.size_y, l.energy, l.color = "RECTANGLE", sx, sy, daya, rgba(col)[:3]
    ob = link(bpy.data.objects.new("isi", l))
    ob.location, ob.rotation_euler = loc, (Vector(tuju) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    ob.visible_camera = ob.visible_glossy = False


# ---------- susunan ----------
def build():
    s = reset()
    sky("#4a3a78", "#0c1440", 0.75)
    ac = mesh_ac()
    jalan()
    perabot()
    jembatan()
    P, H = PUTIH, HITAM
    # kiri
    gedung(-1, 1.6, 7.4, 21, "#c9b79c", 1, ac=ac, toko="rak",
           bilah=(("家電", 1.5, 3.4, 7.5, 0.6, BIRU, P), ("パソコン", 1.5, 6, 13.5, 1.2, KUNING, H), ("買取", 1.3, 2.8, 8.4, 5.4, ORANYE, P)),
           papan=(("家電とパソコン", 0, 4.75, 6.9, 1.1, BIRU, P, False),), gambar2=(("robot", 0.3, 14.3, 5.2, 5.6, "#2447a8"),))
    g = gedung(-1, 9.2, 11.6, 23, "#a3202c", 2, ac=ac, toko="game", lampu=("#ffc4d8", "#ffe2a0"), bingkai="#5e0f1a",
               bilah=(("ゲーム", 1.9, 6.0, 14.2, 0.5, "#c4101f", KUNING),),
               papan=(("クレーンゲーム", 2.6, 9.6, 5.0, 1.5, "#1b1440", CYAN, False), ("中古ゲーム", -3.1, 9.6, 4.6, 1.5, KUNING, H, False), ("音楽ゲーム", 4.45, 15.1, 1.45, 6.6, "#241150", MAGENTA, True)),
               gambar2=(("kucing", -1.2, 15.0, 8.2, 7.2, "#e8408c"), ("pad", 0, 21.0, 9.6, 3.6, "#2b3ab8")), atap=(None, "電気街", 6.4, 2.5, "#131a3a", CYAN))
    pusat_game(g, 11.6)
    gedung(-1, 21.2, 6.6, 28, "#7f93a8", 3, ac=ac, toko="rak",
           bilah=(("メイド喫茶", 1.6, 7, 10.4, 0.5, "#ff6fae", P), ("部品", 1.6, 3.4, 16.6, 0.7, H, KUNING), ("カラオケ", 2.0, 6.2, 22.3, 0.9, "#0e2f6e", CYAN)),
           papan=(("電子部品", 0, 4.75, 6.0, 1.1, "#0f7a4a", P, False),), gambar2=(("gadis", 0, 12.5, 5.8, 6.6, "#ff9ec6"),))
    gedung(-1, 28.2, 7.8, 21, "#b98d6f", 4, ac=ac, toko="rak",
           bilah=(("ラーメン", 1.6, 5.4, 9.0, 0.5, MERAH, P), ("牛丼", 1.5, 3.2, 14.6, 0.7, ORANYE, P)),
           papan=(("ラーメン", 0, 4.75, 7.0, 1.1, MERAH, KUNING, False),), gambar2=(("ramen", 0, 12, 6, 6, "#7a1420"),), atap=("bintang", "", 5.4, 5, "#3a1d86", P))
    gedung(-1, 36.4, 7.6, 31, "#dcd6c8", 5, ac=ac, toko="rak", lampu=("#cfe6ff", "#ffe6b8"),
           bilah=(("フィギュア", 1.9, 8.2, 12, 0.5, "#0c8f9c", P), ("漫画", 1.9, 4, 19.8, 0.6, MERAH, P), ("免税", 1.7, 3.8, 25.2, 0.7, KUNING, H)),
           papan=(("フィギュア", 0, 4.75, 7.0, 1.1, "#0c8f9c", P, False),), gambar2=(("robot", 0, 13, 6, 7, "#e8562a"),))
    # kanan
    gedung(1, 1.2, 8.8, 19, "#8f9cb0", 6, ac=ac, toko="rak",
           bilah=(("免税店", 1.6, 4.4, 8.4, 0.6, MERAH, P), ("アニメ", 1.5, 4.4, 14, 1.0, CYAN, H)),
           papan=(("免税店", 0, 4.75, 8.0, 1.1, MERAH, P, False),), gambar2=(("bintang", 0, 12.5, 6, 6, "#20307e"),))
    gedung(1, 10.2, 6.8, 29, "#e3dccb", 7, ac=ac, toko="rak",
           bilah=(("世界の無線会館", 2.3, 14.5, 14.4, 0.5, "#ffc414", "#14141c"), ("電気街", 1.7, 4.8, 25, 0.8, "#c4101f", P)),
           papan=(("無線会館", 0, 4.75, 6.2, 1.1, KUNING, H, False),), gambar2=(("gadis", 0, 14, 5.8, 7, "#ffb0a0"),))
    gedung(1, 17.2, 7.8, 24, "#6f7f9a", 8, ac=ac, toko="rak",
           bilah=(("漫画", 1.8, 3.8, 8.2, 0.6, "#e0257c", P), ("アニメ", 1.8, 5.4, 14.0, 0.8, "#1549c4", P), ("同人誌", 1.6, 4.2, 20.0, 1.0, "#f4f0e6", MERAH)),
           papan=(("漫画とアニメ", 0, 4.75, 7.2, 1.1, "#e0257c", P, False),), gambar2=(("kucing", 0, 13, 6.4, 6.4, "#1aa5b8"),), atap=("pad", "", 5.4, 4.6, "#d8306c", P))
    gedung(1, 25.4, 8.6, 32, "#a9a2b8", 9, ac=ac, toko="rak", lampu=("#cfe6ff", "#ffd9a0"),
           bilah=(("カラオケ", 2.0, 7.4, 11.0, 0.5, "#5a1fb0", KUNING), ("居酒屋", 1.7, 4.6, 18.0, 0.7, "#b3131f", P), ("秋葉原", 2.2, 6.6, 26, 0.8, "#0d6b45", P)),
           papan=(("カラオケ", 0, 4.75, 7.8, 1.1, "#5a1fb0", KUNING, False),), gambar2=(("bintang", 0, 14, 7, 8, "#141a4a"),))
    gedung(1, 34.4, 9.6, 22, "#c98f72", 10, ac=ac, toko="rak",
           bilah=(("牛丼", 1.7, 3.8, 8.4, 0.6, ORANYE, P), ("中古ゲーム", 1.8, 8.0, 15.4, 0.7, "#12224f", CYAN)),
           papan=(("牛丼", 0, 4.75, 8.6, 1.1, ORANYE, P, False),), gambar2=(("ramen", 0, 13, 7, 6, "#c23a1a"),), atap=("kucing", "", 6, 5, "#0f8f7a", P))
    # setelah jembatan
    for sisi, y0, W, T, wl, sd, bl, at in (
            (-1, 57, 9, 25, "#8a94aa", 11, (("カメラ", 2, 6, 17, 0.5, "#0f56c8", P), ("漫画", 1.8, 4, 8.6, 0.8, MAGENTA, P)), (None, "電気街", 7, 3, "#c4101f", P)),
            (-1, 66.6, 11, 36, "#b7a98f", 12, (("パソコン", 2.4, 9, 24, 0.6, "#0c8f9c", P),), ("bintang", "", 8, 7, "#c02a78", P)),
            (-1, 78, 12, 30, "#6d7590", 13, (("家電", 2.4, 6, 20, 0.6, MERAH, P),), None),
            (1, 57, 8, 30, "#c7b8a2", 14, (("書店", 2, 5, 17, 0.5, "#0d6b45", P), ("買取", 2, 5, 24, 0.7, KUNING, H), ("ゲーム", 1.8, 4.6, 9, 0.8, "#c4101f", P)), ("gadis", "", 7, 7, "#3b2fa0", P)),
            (1, 65.6, 12, 23, "#7f8ca6", 15, (("ホテル", 2.4, 7, 17, 0.6, "#5a1fb0", P),), None),
            (1, 78, 12, 38, "#a08fa8", 16, (("電器", 2.4, 6, 24, 0.6, ORANYE, P),), None)):
        gedung(sisi, y0, W, T, wl, sd, ac=ac, bilah=bl, atap=at, jauh=True)
    cakrawala()
    # dinding samping yang terbuka di sela jembatan
    gambar("pad", (-12.6, 56.7, 18.5), 7.6, 6.4, "#0c8f9c")
    gambar("kucing", (12.4, 56.7, 23.5), 7.2, 7.2, "#e8408c")
    sign("アニメ", (12.4, 56.7, 16.6), 7.2, 3.2, "#1549c4", PUTIH, glow=0.55, fg_glow=1.4, frame=PUTIH)

    # kendaraan: lalu lintas kiri; x>0 datang ke arah kamera dan menunggu di garis henti
    taksi, sedan, van = mobil("#1c2c6e"), mobil("#e9a21c"), mobil("#d9dde3", False)
    copies(taksi, [((1.35, 10.2, 0), 0, 1), ((3.65, 16.4, 0), 0, 1), ((3.7, 44.6, 0), 0, 1)])
    copies(sedan, [((3.65, 10.6, 0), 0, 1), ((1.35, 45, 0), 0, 1)])
    copies(van, [((1.35, 15.8, 0), 0, 1), ((-3.7, 33, 0), PI, 1)])
    jln = copies(mobil("#d8343a"), [((-1.4, 12.5, 0), PI, 1)])[0]
    jln.keyframe_insert("location", frame=1)
    jln.location.y = 33
    jln.keyframe_insert("location", frame=84)

    kereta(48, 26, -150, -1)
    kereta(52, -76, 21, 1)
    orang()

    lampu_area((0, 20, 30), (0, 20, 0), 13, 60, 8000, "#b4c0ff")
    lampu_area((0, -22, 9), (0, 6, 2), 14, 8, 5000, "#ffe0c8")
    lampu_area((0, 22, 15), (0, 50, 8), 12, 5, 4200, "#ffeeda")

    camera([
        dict(f=(1, 84), pos=((0.5, -9.6, 2.1), (0.2, -8.0, 2.3)), look=((0, 14, 7.4), (0, 14, 7.8)), lens=24),
        dict(f=(85, 150), pos=((1.3, 7.0, 0.95), (0.2, 7.3, 1.15)), look=((-8, 14.6, 6.6), (-8, 15.0, 7.2)), lens=22),
        dict(f=(151, 216), pos=((0.6, 21.5, 3.2), (-0.4, 16, 12.0)), look=((0, 47, 9), (0, 48, 8.6)), lens=25),
    ])
    # papan menyala cukup terlihat lewat pantulan; sinar langsung hanya dari lampu area (2,5x lebih cepat, tanpa bintik)
    for m in bpy.data.materials:
        m.cycles.emission_sampling = "NONE"
    c = s.cycles
    c.use_light_tree, c.use_fast_gi, c.fast_gi_method, c.ao_bounces_render = False, True, "REPLACE", 1
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.view_settings.exposure = 0.3
    bloom(0.35, 1.2, 0.4)
