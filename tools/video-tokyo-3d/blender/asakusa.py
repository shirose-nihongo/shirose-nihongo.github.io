"""Asakusa saat matahari terbenam: Kaminarimon, Nakamise-dori, lalu pagoda, Hozomon, dan Skytree.
Sumbu +y = utara (arah jalan). Gerbang di y=0, Nakamise y 8..64, Hozomon y=80, aula utama y=118."""
import math
import random

from kit import *

VERM, VERM_D, RED, GOLD = "#cf2f17", "#a32212", "#c5121a", "#d9a441"
CREAM, WOOD, BLACK, GREEN = "#f3e6d0", "#7a4a2a", "#17151a", "#2f6b57"
SHOTS = ((1, 84), (85, 150), (151, 216))
SHOP_W, SHOP_Y0, SHOP_N, SHOP_X = 3.5, 9.0, 16, 3.2


# ---------- bentuk dasar ----------
def bx(b, c, s, m):
    """Kotak tegak lurus lewat poly: jauh lebih cepat dari b.box untuk ribuan buah."""
    pts = [(c[0] + i * s[0] / 2, c[1] + j * s[1] / 2, c[2] + k * s[2] / 2) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    b.poly(pts, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)


def beam(b, p, q, w, h, m):
    """Balok dari titik p ke q dengan lebar w dan tinggi h."""
    p, q = Vector(p), Vector(q)
    d = (q - p).normalized()
    s = d.cross(Vector((0, 0, 1)))
    s = s.normalized() if s.length > 1e-4 else Vector((1, 0, 0))
    u = s.cross(d)
    pts = [e + s * (i * w / 2) + u * (k * h / 2) for e in (p, q) for i, k in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    b.poly(pts, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m)


def tube(b, pts, r, m, seg=8, close=False):
    """Pipa mengikuti titik-titik; r boleh angka atau daftar jari-jari."""
    pts = [Vector(p) for p in pts]
    n = len(pts)
    ring = []
    for i, p in enumerate(pts):
        d = (pts[(i + 1) % n] - pts[i - 1]) if close else pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]
        d.normalize()
        s = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.95 else Vector((0, 1, 0))).normalized()
        u = s.cross(d)
        rr = r[i] if isinstance(r, (list, tuple)) else r
        ring += [p + (s * math.cos(a) + u * math.sin(a)) * rr for a in (2 * math.pi * k / seg for k in range(seg))]
    fs = [(i * seg + k, i * seg + (k + 1) % seg, ((i + 1) % n) * seg + (k + 1) % seg, ((i + 1) % n) * seg + k) for i in range(n if close else n - 1) for k in range(seg)]
    if not close:
        fs += [tuple(range(seg)), tuple(range((n - 1) * seg, n * seg))]
    b.poly(ring, fs, m, True)


def roof(b, c, A, B, H, run, gable=True, p=1.35, lift=0.5, gap=0.35, th=0.22, over=2.0, k=1.0, tile="#4d5560", tile2="#6a7380", raft=True):
    """Atap Jepang melengkung. A, B = setengah lebar tepi atap (x, y); run = lebar bagian limas.
    gable=True: irimoya (limas + pelana, bubungan sejajar x). gable=False: hanya sabuk limas setinggi H.
    c = pusat pada ketinggian tepi atap. over = tonjolan tepi atap dari dinding."""
    cx, cy, cz = c
    S = B if gable else run
    t1, t2, red, tip = mat(tile, 0.55), mat(tile2, 0.42), mat(VERM_D, 0.6), mat("#f2dfae", 0.6)

    def pt(side, s, lat, up=0.0):
        hw = (A if side < 2 else B) - min(s, run)
        t = min(1, abs(lat) / hw) if hw > 1e-6 else 1
        z = cz + H * (s / S) ** p + lift * t ** 3 * max(0, 1 - s / run) ** 1.5 + up
        out = (B if side < 2 else A) - s
        return [(cx + lat, cy - out, z), (cx + lat, cy + out, z), (cx - out, cy + lat, z), (cx + out, cy + lat, z)][side]

    for side in range(4):
        half, smax = (A, S) if side < 2 else (B, run)
        nt, ns = 24, 10
        pts = []
        for i in range(ns + 1):
            s = smax * i / ns
            hw = half - min(s, run)
            pts += [pt(side, s, hw * (2 * j / nt - 1)) for j in range(nt + 1)]
        b.poly(pts, [(i * (nt + 1) + j, i * (nt + 1) + j + 1, (i + 1) * (nt + 1) + j + 1, (i + 1) * (nt + 1) + j) for i in range(ns) for j in range(nt)], t1, True)
        # tepi atap dan sisi bawah
        whw, inner = half - over, (B if side < 2 else A) - over
        e = [pt(side, 0, half * (2 * j / nt - 1)) for j in range(nt + 1)]
        lo = [(x, y, z - th) for x, y, z in e]
        zi = cz - th + over * 0.18
        inn = []
        for j in range(nt + 1):
            l = whw * (2 * j / nt - 1)
            inn.append([(cx + l, cy - inner, zi), (cx + l, cy + inner, zi), (cx - inner, cy + l, zi), (cx + inner, cy + l, zi)][side])
        n = nt + 1
        b.poly(e + lo, [(j, j + 1, n + j + 1, n + j) for j in range(nt)], t2)
        b.poly(lo + inn, [(j, j + 1, n + j + 1, n + j) for j in range(nt)], red)
        # genteng setengah bulat dari tepi ke bubungan
        m = int(half * 2 / gap)
        r = gap * 0.3
        for i in range(m):
            lat = (i + 0.5) * gap - m * gap / 2
            top = smax if (abs(lat) < half - run - 0.02) else half - abs(lat)
            if top < 0.15:
                continue
            q = max(2, int(top / S * 9))
            ps = []
            for h in range(q + 1):
                base = Vector(pt(side, top * h / q - (0.06 if h == 0 else 0), lat) if h else pt(side, 0, lat))
                lx = Vector((1, 0, 0)) if side < 2 else Vector((0, 1, 0))
                ps += [base - lx * r, base - lx * r * 0.6 + Vector((0, 0, r)), base + lx * r * 0.6 + Vector((0, 0, r)), base + lx * r]
            b.poly(ps, [(h * 4 + w, h * 4 + w + 1, h * 4 + w + 5, h * 4 + w + 4) for h in range(q) for w in range(3)] + [(0, 1, 2, 3)], t2, True)
        # kasau dengan ujung krem
        if raft:
            rg = gap * 1.15
            m = int((half - 0.1) * 2 / rg)
            for i in range(m + 1):
                lat = i * rg - m * rg / 2
                o = Vector(pt(side, 0.18, lat)) - Vector((0, 0, th + 0.1 * k + 0.02))
                l = max(-whw, min(whw, lat))
                w = Vector([(cx + l, cy - inner, 0), (cx + l, cy + inner, 0), (cx - inner, cy + l, 0), (cx + inner, cy + l, 0)][side])
                w.z = zi - 0.1 * k
                beam(b, w, o, 0.13 * k, 0.15 * k, mat(VERM, 0.6))
                d = (o - w).normalized()
                beam(b, o, o + d * 0.04, 0.14 * k, 0.16 * k, tip)
    a = A - run
    for sx in (-1, 1):
        for side in (0, 1):
            hip = [pt(side, run * i / 8, sx * (A - run * i / 8), 0.06 * k) for i in range(9)]
            tube(b, hip, [0.2 * k * (1 - 0.03 * i) for i in range(9)], t2)
            e = Vector(hip[0])
            b.ball(e + Vector((0, 0, 0.12 * k)), 0.2 * k, t1, (0.9, 0.9, 1.3), 10)
            if gable:
                v = [pt(side, run + (S - run) * i / 8, sx * a, 0.08 * k) for i in range(9)]
                tube(b, v, 0.19 * k, t2)
                tube(b, [(x + sx * 0.12, y, z - 0.3 * k) for x, y, z in v], 0.14 * k, mat(VERM, 0.6))
        if gable:
            f = [pt(0, run + (S - run) * i / 8, sx * (a - 0.03)) for i in range(9)]
            f += [pt(1, run + (S - run) * i / 8, sx * (a - 0.03)) for i in range(7, -1, -1)]
            b.poly(f, [tuple(range(len(f)))], mat(CREAM))
            b.ball((cx + sx * a, cy, cz + H - 0.9 * k), 0.35 * k, mat(GOLD, 0.35, 0.8), (0.4, 1, 1.2), 12)
    if gable:
        z = cz + H
        bx(b, (cx, cy, z + 0.12 * k), (2 * a + 0.3, 0.62 * k, 0.4 * k), t1)
        bx(b, (cx, cy, z + 0.4 * k), (2 * a + 0.4, 0.44 * k, 0.24 * k), t2)
        b.cyl((cx, cy, z + 0.56 * k), 0.17 * k, 2 * a + 0.5, t1, seg=12, axis="X")
        for sx in (-1, 1):
            x = cx + sx * (a + 0.25)
            bx(b, (x, cy, z + 0.35 * k), (0.25 * k, 0.9 * k, 0.95 * k), t1)
            b.cyl((x, cy, z + 1.0 * k), 0.2 * k, 0.7 * k, t2, 0.03 * k, 8)


def lantern_r(z, h, r, neck):
    """Jari-jari badan lentera pada ketinggian z dari pusat."""
    t = min(1, abs(z) / (h / 2))
    return neck + (r - neck) * (1 - t ** 3.2) ** 0.62


def lantern(b, c, r, h, red, ribs=14, band=0.12, seg=32, cap=BLACK, trim=GOLD):
    """Lentera kertas berusuk: badan setinggi h, cincin logam di atas dan bawah."""
    neck = r * 0.72
    n = ribs * 4
    prof = []
    for i in range(n + 1):
        z = -h / 2 + h * i / n
        prof.append((lantern_r(z, h, r, neck) - r * 0.014 * (1 - math.cos(2 * math.pi * i / 4)), z))
    b.lathe(c, prof, red, seg)
    cm, gm = mat(cap, 0.35, 0.3), mat(trim, 0.35, 0.8)
    bh = h * band
    for s in (-1, 1):
        z = c[2] + s * (h / 2 + bh / 2 - h * 0.015)
        b.cyl((c[0], c[1], z), neck * 1.03, bh, cm, seg=seg)
        for e in (-1, 1):
            b.cyl((c[0], c[1], z + e * bh * 0.42), neck * 1.06, bh * 0.12, gm, seg=seg)


def wrap(body, c, rfun, rmax, w, h, m, off, bold=0.0, name="tulisan"):
    """Huruf kuas yang ditekuk mengikuti permukaan lentera, selalu `off` meter di depannya."""
    g = text(body, (0, 0, 0), w, h, m, "brush", vertical=True, depth=0.006, bold=bold)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    for ob in list(g.children):
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
        me.transform(ob.matrix_world)
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
        bpy.data.objects.remove(ob)
    bpy.data.objects.remove(g)
    for ax, size in ((0, w), (2, h)):
        for i in range(1, 28):
            co, no = [0, 0, 0], [0, 0, 0]
            co[ax], no[ax] = size * (i / 28 - 0.5), 1
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    for v in bm.verts:
        r, a = rfun(v.co.z) + off - v.co.y, v.co.x / rmax
        v.co = (c[0] + r * math.sin(a), c[1] - r * math.cos(a), c[2] + v.co.z)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(m)
    return link(bpy.data.objects.new(name, me))


# ---------- bagian kuil ----------
def bracket(b, x, y, z, k, side=0):
    """Tokyo: susunan balok penyangga atap, melebar ke atas. side 0 = muka x, 1 = muka y."""
    v, g = mat(VERM, 0.6), mat("#e9c98a", 0.6)
    for i in range(3):
        w, d, zz = (0.35 + 0.42 * i) * k, (0.35 + 0.32 * i) * k, z + 0.27 * k * i
        bx(b, (x, y, zz + 0.07 * k), (w, d, 0.14 * k) if not side else (d, w, 0.14 * k), v)
        for s in (-1, 0, 1):
            o = s * (w / 2 - 0.09 * k)
            for dd in (-d / 2 + 0.06 * k, d / 2 - 0.06 * k):
                bx(b, (x + (o if not side else dd), y + (dd if not side else o), zz + 0.2 * k), (0.17 * k,) * 2 + (0.12 * k,), g if i == 2 else v)


def storey(b, c, hx, hy, z0, z1, nx, ny, k=1.0, windows=True):
    """Satu lantai: dinding putih, tiang merah, balok, jendela kisi hijau, pintu emas di tengah, dan penyangga atap."""
    cx, cy = c
    v, cr = mat(VERM, 0.55), mat(CREAM)
    H = z1 - z0
    bx(b, (cx, cy, (z0 + z1) / 2), (2 * hx - 0.1 * k, 2 * hy - 0.1 * k, H), cr)
    for side, n, half, out in ((0, nx, hx, -hy), (0, nx, hx, hy), (1, ny, hy, -hx), (1, ny, hy, hx)):
        P = (lambda l, o, z: (cx + l, cy + o, z)) if side == 0 else (lambda l, o, z: (cx + o, cy + l, z))
        D = (lambda w, d, h: (w, d, h)) if side == 0 else (lambda w, d, h: (d, w, h))
        sg = math.copysign(1, out)
        for z, h in ((z0 + 0.1 * k, 0.24 * k), (z1 - 0.95 * k, 0.26 * k), (z1 - 0.06 * k, 0.14 * k)):
            bx(b, P(0, out, z), D(2 * half + 0.3 * k, 0.26 * k, h), v)
        bay = 2 * half / n
        for i in range(n + 1):
            l = -half + bay * i
            b.cyl(P(l, out, (z0 + z1 - 0.8 * k) / 2), 0.17 * k, H - 0.8 * k, v, seg=10)
            x, y, _ = P(l, out + sg * 0.12 * k, 0)
            bracket(b, x, y, z1 - 0.8 * k, k, side)
        for i in range(n):
            l = -half + bay * (i + 0.5)
            wz0, wz1 = z0 + 0.3 * k, z1 - 1.15 * k
            if not windows or wz1 - wz0 < 0.3:
                continue
            door = n % 2 and i == n // 2
            ww, zz, hh = bay * (0.7 if door else 0.62), (wz0 + wz1) / 2, (wz1 - wz0) * (0.96 if door else 0.7)
            o = out + sg * 0.02 * k
            bx(b, P(l, o, zz), D(ww + 0.12 * k, 0.12 * k, hh + 0.1 * k), v)
            bx(b, P(l, o + sg * 0.05 * k, zz), D(ww, 0.1 * k, hh), mat("#7c2114" if door else "#1d3f35", 0.6))
            for j in range(2 if door else 6):
                q = -ww / 2 + ww * (j + 0.5) / (2 if door else 6)
                bx(b, P(l + q, o + sg * 0.12 * k, zz), D(ww * (0.4 if door else 0.07), 0.06 * k, hh * 0.92), mat(GOLD, 0.45, 0.3) if door else mat("#4c9578", 0.6))


def rail(b, c, hx, hy, z, k=1.0):
    v = mat(VERM, 0.55)
    cx, cy = c
    bx(b, (cx, cy, z), (2 * hx + 0.2, 2 * hy + 0.2, 0.16 * k), mat("#8f6a48"))
    for zz in (0.35, 0.65):
        for s in (-1, 1):
            bx(b, (cx, cy + s * hy, z + zz * k), (2 * hx + 0.4 * k, 0.09 * k, 0.09 * k), v)
            bx(b, (cx + s * hx, cy, z + zz * k), (0.09 * k, 2 * hy + 0.4 * k, 0.09 * k), v)
    n = max(3, int(2 * hx / (1.1 * k)))
    for i in range(n + 1):
        t = 2 * i / n - 1
        for s in (-1, 1):
            bx(b, (cx + t * hx, cy + s * hy, z + 0.36 * k), (0.09 * k, 0.09 * k, 0.72 * k), v)
            bx(b, (cx + s * hx, cy + t * hy, z + 0.36 * k), (0.09 * k, 0.09 * k, 0.72 * k), v)


def guardian(b, x, y, z, wind):
    """Fujin (hijau, kantong angin) atau Raijin (merah, lingkaran genderang), disederhanakan ala mainan."""
    sk = mat("#4f9a80" if wind else "#c94a32", 0.6)
    cloth, gold, hair = mat("#e8b23c" if wind else "#3a6ea5", 0.6), mat(GOLD, 0.35, 0.7), mat("#e6dccb" if wind else "#3a1712", 0.7)
    P = lambda dx, dy, dz: (x + dx, y + dy, z + dz)
    b.ball(P(0, 0.1, 0.05), 0.75, mat("#5d6470"), (1.1, 0.7, 0.45), 12)
    for s in (-1, 1):
        tube(b, [P(s * 0.2, 0, 1.15), P(s * 0.42, -0.12, 0.8), P(s * 0.4, 0, 0.35)], [0.26, 0.22, 0.13], cloth)
        tube(b, [P(s * 0.4, 1.0, 0.0)[:1] + (y, z + 0.4), P(s * 0.42, -0.1, 0.25)], 0.12, sk)
        up = 2.3 if (s > 0) != wind else 1.75
        tube(b, [P(s * 0.34, 0, 1.85), P(s * 0.75, -0.1, 1.8), P(s * 0.85, -0.22, up)], [0.19, 0.16, 0.12], sk)
        b.ball(P(s * 0.85, -0.22, up + 0.08), 0.16, sk, seg=10)
        b.cyl(P(s * 0.62, -0.06, 1.82), 0.185, 0.1, gold, seg=12, axis="X")
        b.ball(P(s * 0.12, -0.36, 2.32), 0.055, mat("#fff3c4", 0.3, emit=0.6), seg=8)
        b.cyl(P(s * 0.16, -0.05, 2.68), 0.06, 0.24, gold, 0.01, 8)
        tube(b, [P(s * 0.35, 0.2, 2.0), P(s * 0.75, 0.25, 1.4), P(s * 0.65, 0.1, 0.8), P(s * 0.95, 0.05, 0.45)], 0.07, mat("#f0ead8"))
    b.ball(P(0, 0, 1.6), 0.45, sk, (1.05, 0.72, 1.0), 16)
    b.ball(P(0, -0.08, 1.25), 0.36, sk, (1, 0.8, 0.8), 14)
    b.cyl(P(0, 0, 1.08), 0.38, 0.16, gold, seg=16)
    b.ball(P(0, -0.08, 2.28), 0.31, sk, (1, 0.95, 1), 16)
    b.ball(P(0, 0.08, 2.4), 0.36, hair, (1.15, 0.8, 1), 14)
    b.box(P(0, -0.37, 2.17), (0.26, 0.06, 0.07), mat("#fbf4e6"))
    if wind:
        tube(b, [P(math.cos(a) * 1.0, 0.25, 2.0 + math.sin(a) * 1.05) for a in (math.pi * i / 12 for i in range(13))], [0.1 + 0.2 * math.sin(math.pi * i / 12) for i in range(13)], mat("#efe8d6"), 10)
    else:
        ring = [P(math.cos(a) * 1.05, 0.35, 1.95 + math.sin(a) * 1.05) for a in (2 * math.pi * i / 24 for i in range(24))]
        tube(b, ring, 0.045, gold, 6, True)
        for i in range(0, 24, 3):
            q = ring[i]
            b.cyl((q[0], q[1] - 0.05, q[2]), 0.2, 0.22, mat("#7a2a1a"), seg=14, axis="Y")
            b.cyl((q[0], q[1] - 0.17, q[2]), 0.17, 0.03, mat("#f4e7c8"), seg=14, axis="Y")


def kaminarimon():
    b = Build()
    v, vd, gold, blk = mat(VERM, 0.42, coat=0.25), mat(VERM_D, 0.6), mat(GOLD, 0.35, 0.8), mat(BLACK, 0.4, 0.3)
    stone, cr = mat("#a89f94", 0.8), mat(CREAM)
    PX, PY = (-5.1, -2.45, 2.45, 5.1), (-2.2, 2.2)
    for x in PX:
        for y in PY + (0,):
            b.cyl((x, y, 0.09), 0.58, 0.18, stone, 0.5, 24)
            b.cyl((x, y, 3.4), 0.33, 6.7, v, seg=24)
            b.cyl((x, y, 0.45), 0.36, 0.55, blk, seg=24)
            for z in (0.74, 5.75):
                b.cyl((x, y, z), 0.355, 0.1, gold, seg=24)
    for s in (-1, 1):  # ruang samping dengan patung penjaga
        x = s * 3.775
        bx(b, (x, 0, 0.45), (2.3, 4.3, 0.9), stone)
        bx(b, (x, -2.2, 1.05), (2.1, 0.2, 0.55), v)
        bx(b, (x, -2.32, 1.05), (1.7, 0.06, 0.3), mat("#1f5a47", 0.5))
        bx(b, (x, 0.3, 3.3), (2.2, 0.12, 4.9), mat("#e2b45c", 0.7, emit=0.28))
        for sx in (-1, 1):
            bx(b, (x + sx * 1.22, 0, 3.3), (0.1, 4.0, 4.9), vd)
        guardian(b, x, -0.95, 1.35, s > 0)
        for i in range(9):
            bx(b, (x - 0.96 + i * 0.24, -2.2, 3.0), (0.055, 0.07, 3.5), v)
        for z in (1.4, 2.2, 3.9, 4.75):
            bx(b, (x, -2.2, z), (2.1, 0.1, 0.09), v)
        bx(b, (x, -2.2, 5.2), (2.1, 0.16, 0.85), cr)
        for i in range(5):
            bx(b, (x - 0.8 + i * 0.4, -2.3, 5.2), (0.1, 0.08, 0.7), mat(GREEN, 0.6))
    for y in PY:  # balok, papan hijau-emas, dinding putih, penyangga
        o = math.copysign(1, y)
        bx(b, (0, y, 5.98), (11.7, 0.36, 0.42), v)
        bx(b, (0, y, 6.62), (11.9, 0.42, 0.3), v)
        bx(b, (0, y, 6.31), (10.4, 0.24, 0.34), mat("#1f5a47", 0.5))
        for i in range(27):
            x = -5.07 + i * 0.39
            b.box((x, y + o * 0.13, 6.31), (0.17, 0.05, 0.17), gold, ry=math.pi / 4)
        for x in PX:
            bx(b, (x, y + o * 0.2, 6.62), (0.5, 0.06, 0.22), gold)
        bx(b, (0, y - o * 0.1, 7.2), (11.2, 0.14, 0.95), cr)
        for i in range(9):
            bracket(b, -5.1 + 10.2 * i / 8, y + o * 0.2, 6.78, 0.95)
    for x in (-5.1, 5.1):
        bx(b, (x, 0, 6.3), (0.36, 4.6, 1.0), v)
        bx(b, (x, 0, 7.2), (0.14, 4.4, 0.95), cr)
        bx(b, (x, 0, 3.4), (0.14, 4.2, 5.4), vd)
    for x in (-2.45, 2.45):
        bx(b, (x, 0, 6.3), (0.3, 4.4, 0.5), v)
    bx(b, (0, 0, 7.3), (10.2, 4.4, 0.1), vd)
    for i in range(12):
        bx(b, (-4.7 + i * 0.85, 0, 7.2), (0.12, 4.4, 0.14), v)
    roof(b, (0, 0, 7.72), 7.7, 4.6, 3.95, 2.5, lift=0.75, gap=0.34, over=2.35)
    b.done("kaminarimon")
    # papan nama dan lentera
    sign("金龍山", (0, -2.62, 6.72), 2.5, 0.92, "#1b1a22", "#f0c45a", kind="brush", frame=GOLD, fg_glow=0.25, depth=0.14, pad=0.16)
    c, r, h = (0, -0.55, 4.28), 1.66, 3.12
    lb = Build()
    lantern(lb, c, r, h, mat(RED, 0.6, emit=0.22), ribs=24, band=0.125, seg=72)
    lb.cyl((c[0], c[1], c[2] - 2.0), 0.8, 0.14, mat(GOLD, 0.4, 0.7), 1.0, 32)
    lb.cyl((c[0], c[1], 6.6), 0.09, 1.0, blk, seg=10)
    lb.done("lentera-besar")
    rf = lambda z: lantern_r(z, h, r, r * 0.72)
    wrap("雷門", c, rf, r, 1.75, 2.75, mat("#fdf3e2", 0.7, emit=0.25), 0.02, 0.035)
    wrap("雷門", c, rf, r, 1.75, 2.75, mat("#0c0a0c", 0.7), 0.05, 0.004)
    for s in (-1, 1):
        cs, lb = (s * 3.775, -2.95, 5.15), Build()
        lantern(lb, cs, 0.44, 1.0, mat("#f7e3bd", 0.7, emit=0.55), ribs=12, seg=32)
        lb.cyl((cs[0], cs[1], 6.1), 0.025, 0.9, blk, seg=8)
        lb.done("lentera-samping")
        wrap("浅草", cs, lambda z: lantern_r(z, 1.0, 0.44, 0.317), 0.44, 0.42, 0.84, mat(BLACK, 0.7), 0.014, 0.01)


def hozomon():
    b, (cx, cy) = Build(), (0, 80)
    v, gold = mat(VERM, 0.5), mat(GOLD, 0.35, 0.8)
    bx(b, (cx, cy, 0.25), (21, 11, 0.5), mat("#a89f94", 0.8))
    xs = [-8.6, -5.3, -1.9, 1.9, 5.3, 8.6]
    for x in xs:
        for y in (-3.6, 0, 3.6):
            b.cyl((x, cy + y, 3.3), 0.38, 5.8, v, seg=18)
            b.cyl((x, cy + y, 0.75), 0.42, 0.5, mat(BLACK, 0.4, 0.3), seg=18)
    for x0, x1 in ((-8.6, -5.3), (5.3, 8.6)):
        x = (x0 + x1) / 2
        bx(b, (x, cy, 3.2), (3.3, 6.6, 5.2), mat("#5a1a10"))
        for i in range(12):
            bx(b, (x0 + 0.4 + i * 0.23, cy - 3.6, 3.4), (0.07, 0.1, 4), mat("#d8762e", 0.6))
        bx(b, (x, cy - 3.6, 1.2), (3.0, 0.2, 0.8), v)
        bx(b, (x, cy - 3.45, 3.4), (2.7, 0.08, 3.9), mat("#f0b050", 0.7, emit=0.35))
    for y in (-3.6, 3.6):
        for z, h in ((5.5, 0.45), (6.5, 0.4)):
            bx(b, (cx, cy + y, z), (17.8, 0.45, h), v)
        bx(b, (cx, cy + y, 6.0), (17, 0.3, 0.6), mat("#1f5a47", 0.5))
        for i in range(11):
            bracket(b, -8.6 + 1.72 * i, cy + y + math.copysign(0.2, y), 6.3, 1.0)
        for i in range(30):
            bx(b, (-8.4 + i * 0.58, cy + y + math.copysign(0.18, y), 6.0), (0.22, 0.05, 0.22), gold)
    roof(b, (cx, cy, 7.5), 11.2, 6.3, 1.5, 2.6, gable=False, lift=0.6, gap=0.5, over=2.3, k=1.2)
    rail(b, (cx, cy), 9.0, 4.2, 8.9, 1.2)
    storey(b, (cx, cy), 8.1, 3.4, 8.9, 12.7, 5, 2, 1.25)
    roof(b, (cx, cy, 13.0), 12.0, 7.1, 6.0, 3.6, lift=1.1, gap=0.5, over=3.5, k=1.4)
    lc = (0, cy - 3.2, 3.95)
    lantern(b, lc, 1.35, 2.5, mat(RED, 0.6, emit=0.5), ribs=18, seg=48)
    for s in (-1, 1):
        lantern(b, (s * 3.6, cy - 3.9, 4.0), 0.62, 1.9, mat("#6f8f78", 0.4, 0.6), ribs=4, seg=20)
    b.done("hozomon")
    wrap("小舟町", lc, lambda z: lantern_r(z, 2.5, 1.35, 0.972), 1.35, 1.1, 2.3, mat("#0c0a0c", 0.7), 0.04, 0.02)


def main_hall():
    b, cy = Build(), 118
    bx(b, (0, cy, 1.5), (44, 32, 3), mat("#b5aa9c", 0.8))
    storey(b, (0, cy), 17, 12, 3, 14, 7, 4, 1.8)
    roof(b, (0, cy, 14.6), 23.5, 17.5, 18.5, 8, p=1.45, lift=2.2, gap=0.85, over=5.5, k=2.4, tile="#6d8580", tile2="#8fa8a0")
    b.done("aula-utama")


def pagoda(x=-19.5, y=93):
    b = Build()
    bx(b, (x, y, 2), (15, 15, 4), mat("#d9cdbb", 0.8))
    for i in range(7):
        bx(b, (x - 6 + 2 * i, y - 7.52, 2.0), (1.3, 0.1, 2.4), mat("#8a3a24"))
    rail(b, (x, y), 7.2, 7.2, 4.05, 1.2)
    z, hw = 4.1, 4.3
    for i in range(5):
        H = 4.6 if i == 0 else 3.9
        storey(b, (x, y), hw, hw, z, z + H, 3, 3, 1.1)
        A, top = hw + 3.3, i == 4
        if top:
            roof(b, (x, y, z + H + 0.25), A, A, 4.2, A - 0.02, gable=False, p=1.4, lift=0.9, gap=0.45, over=3.1, k=1.2)
        else:
            roof(b, (x, y, z + H + 0.25), A, A, 1.75, 3.6, gable=False, p=1.25, lift=0.9, gap=0.45, over=3.1, k=1.2)
            rail(b, (x, y), hw + 0.35, hw + 0.35, z + H + 1.95, 0.95)
        z += H + (4.3 if top else 1.95)
        hw -= 0.36
    g = mat(GOLD, 0.35, 0.75)
    b.box((x, y, z + 0.3), (1.5, 1.5, 0.9), g)
    b.ball((x, y, z + 0.9), 0.75, g, (1, 1, 0.7))
    b.cyl((x, y, z + 6), 0.13, 11.5, g, 0.06, 10)
    for i in range(9):
        b.cyl((x, y, z + 2.0 + i * 0.75), 0.85 - i * 0.05, 0.2, g, seg=20)
    b.ball((x, y, z + 9.6), 0.5, g, (0.5, 0.5, 1.8), 10)
    b.ball((x, y, z + 11.6), 0.32, g)
    b.done("pagoda")


def skytree(x=70, y=330, H=150):
    b, k = Build(), H / 634
    a, l = mat("#b7a9c4", 0.7, emit=0.12), mat("#d8cbe0", 0.7, emit=0.22)
    b.lathe((x, y, 0), [(34 * k, 0), (24 * k, 120 * k), (17 * k, 250 * k), (14 * k, 350 * k), (11 * k, 450 * k), (9 * k, 495 * k)], a, 24)
    for i in range(22):
        z0, z1 = i * 22 * k, (i + 1) * 22 * k
        r0, r1 = (34 - 25 * (i / 22) ** 0.6) * k, (34 - 25 * ((i + 1) / 22) ** 0.6) * k
        for j in range(8):
            t0, t1 = 2 * math.pi * j / 8, 2 * math.pi * (j + (0.5 if i % 2 else -0.5)) / 8
            beam(b, (x + r0 * 1.03 * math.cos(t0), y + r0 * 1.03 * math.sin(t0), z0), (x + r1 * 1.03 * math.cos(t1), y + r1 * 1.03 * math.sin(t1), z1), 0.45, 0.45, l)
    glow = mat("#ffd9a8", 0.6, emit=1.0)
    for z, r, h in ((350, 27, 28), (450, 20, 20)):
        b.lathe((x, y, z * k), [(12 * k, -h * k), (r * k, 0), (r * k, h * k * 0.6), (r * 0.7 * k, h * k)], l, 32)
        b.cyl((x, y, z * k + 0.3 * h * k), r * 1.02 * k, h * 0.22 * k, glow, seg=32)
    b.cyl((x, y, 565 * k), 5 * k, 140 * k, l, 2.5 * k, 12)
    b.done("skytree")


# ---------- Nakamise ----------
SHOPS = [("人形焼", "#b3231c", "#fff3da"), ("煎餅", "#f4e3bf", "#2a1712"), ("雷おこし", "#d8a324", "#7a0f12"), ("抹茶", "#2f6a3c", "#fdf6df"),
         ("扇子", "#223a6b", "#f7e7c0"), ("揚げまんじゅう", "#c23a1c", "#fff3da"), ("お土産", "#f4e3bf", "#b3161b"), ("和菓子", "#8d3a63", "#fff0e6"),
         ("きびだんご", "#e58a2b", "#3a1a10"), ("着物", "#4a2f6e", "#ffe9c9"), ("甘味処", "#1f5a55", "#fff3da")]


def shop_shell(roof_col, noren):
    """Cangkang kios menghadap -y, lebar SHOP_W; barang dagangan dibuat terpisah."""
    b, W = Build(), SHOP_W
    v, wd, cr = mat(VERM, 0.5), mat(WOOD, 0.7), mat(CREAM)
    bx(b, (0, 2.0, 0.05), (W, 4, 0.1), mat("#8d8378"))
    bx(b, (0, 2.6, 1.5), (W, 0.1, 3), mat("#ffd9a0", 0.8, emit=0.75))
    bx(b, (0, 1.5, 2.85), (W, 2.6, 0.08), mat("#ffe2b5", 0.8, emit=0.9))
    for s in (-1, 1):
        bx(b, (s * (W / 2 - 0.04), 1.3, 1.5), (0.08, 2.6, 3), wd)
        bx(b, (s * (W / 2 - 0.1), 0, 1.5), (0.2, 0.2, 3), v)
        bx(b, (s * (W / 2 - 0.1), 0, 0.16), (0.24, 0.24, 0.32), mat(BLACK, 0.4))
        bx(b, (s * (W / 2 - 0.1), -0.02, 3.9), (0.18, 0.2, 1.4), v)
    for z in (1.35, 1.85, 2.3):
        bx(b, (0, 2.35, z), (W - 0.3, 0.45, 0.05), wd)
    bx(b, (0, 0, 2.8), (W, 0.24, 0.26), v)
    bx(b, (0, 0.05, 3.9), (W, 0.1, 1.5), cr)
    bx(b, (0, 0, 4.58), (W, 0.24, 0.16), v)
    bx(b, (0, -0.02, 3.3), (W, 0.2, 0.12), v)
    # atap serong kecil di atas etalase
    rc, rc2 = mat(roof_col, 0.5), mat(roof_col, 0.35, 0.15)
    b.poly([(-W / 2, 0, 3.35), (W / 2, 0, 3.35), (W / 2, -0.55, 3.08), (-W / 2, -0.55, 3.08), (W / 2, -1.0, 2.96), (-W / 2, -1.0, 2.96)], [(0, 1, 2, 3), (3, 2, 4, 5)], rc)
    bx(b, (0, -1.0, 2.92), (W, 0.06, 0.12), v)
    for i in range(13):
        x = -W / 2 + W * (i + 0.5) / 13
        beam(b, (x, 0, 3.38), (x, -0.55, 3.11), 0.09, 0.07, rc2)
        beam(b, (x, -0.55, 3.11), (x, -1.03, 2.98), 0.09, 0.07, rc2)
    # noren: lima lembar kain dengan lambang bulat
    nm, wh = mat(noren, 0.9), mat("#fff6e4", 0.9)
    bx(b, (0, -0.2, 2.62), (W - 0.5, 0.05, 0.05), wd)
    for i in range(5):
        x = (i - 2) * 0.58
        b.box((x, -0.2 + 0.02 * (-1) ** i, 2.36), (0.54, 0.02, 0.5), nm, rx=0.06 * (-1) ** i)
        b.cyl((x, -0.235 + 0.02 * (-1) ** i, 2.36), 0.13, 0.02, wh, seg=16, axis="Y")
    # meja bertingkat
    bx(b, (0, 0.1, 0.4), (W - 0.5, 0.7, 0.8), v)
    for i in range(7):
        bx(b, (-1.2 + i * 0.4, -0.27, 0.4), (0.3, 0.06, 0.6), mat("#f0d9ae", 0.7))
    bx(b, (0, 0.65, 0.55), (W - 0.5, 0.5, 1.1), wd)
    return b.mesh("kios")


def goods(kind, seed):
    b, r = Build(), random.Random(seed)
    P = ["#d8332b", "#f2b63c", "#3f8f6b", "#4568b0", "#e88fa8", "#fbf1dc", "#7a4a9a"]
    tray = mat("#3a2016", 0.5)
    spots = [(-1.15 + i * 0.46, y, z) for y, z in ((0.05, 0.8), (0.62, 1.1)) for i in range(6)]
    for i, (x, y, z) in enumerate(spots):
        bx(b, (x, y, z + 0.03), (0.42, 0.4, 0.05), tray)
        z += 0.06
        if kind in ("人形焼", "揚げまんじゅう", "和菓子"):
            cols = {"人形焼": ["#b8743a", "#a8642e"], "揚げまんじゅう": ["#e0a045", "#c98a35"], "和菓子": ["#f2a7b8", "#a9cf8a", "#fbf1dc"]}[kind]
            for a in range(3):
                for c in range(3):
                    b.ball((x - 0.12 + a * 0.12, y - 0.12 + c * 0.12, z + 0.05 + 0.03 * c), 0.066, mat(cols[(i + a) % len(cols)], 0.6), (1, 1, 0.8), 8)
        elif kind == "煎餅":
            for a in range(4):
                b.cyl((x, y - 0.12 + a * 0.08, z + 0.16), 0.17, 0.035, mat(["#a8622c", "#d99a4a", "#2f2a22"][i % 3], 0.6), seg=16, axis="Y")
        elif kind in ("きびだんご", "甘味処"):
            for a in range(3):
                for c in range(3):
                    b.ball((x - 0.12 + a * 0.12, y - 0.1, z + 0.07 + c * 0.11), 0.055, mat(["#f3a9b8", "#fbf1dc", "#9cc77d"][c] if kind == "甘味処" else "#e2b45a", 0.5), seg=8)
        elif kind == "抹茶":
            b.cyl((x, y, z + 0.1), 0.09, 0.2, mat("#f6ecd6"), 0.12, 14)
            b.ball((x, y, z + 0.24), 0.12, mat("#7fae48", 0.6), (1, 1, 1.1), 10)
            b.cyl((x, y, z + 0.4), 0.06, 0.14, mat("#7fae48", 0.6), 0.005, 10)
        elif kind == "お土産":
            if i % 2:
                b.ball((x, y, z + 0.17), 0.17, mat("#c81f1f", 0.4), seg=14)
                b.ball((x, y - 0.1, z + 0.18), 0.1, mat("#fbf1dc"), (1, 0.8, 0.8), 10)
                for s in (-1, 1):
                    b.ball((x + s * 0.04, y - 0.18, z + 0.2), 0.018, mat(BLACK), seg=6)
            else:
                b.ball((x, y, z + 0.13), 0.14, mat("#fbf5ea", 0.4), (1, 0.9, 1.1), 12)
                b.ball((x, y - 0.02, z + 0.33), 0.12, mat("#fbf5ea", 0.4), seg=12)
                b.cyl((x, y - 0.01, z + 0.23), 0.1, 0.035, mat("#c81f1f"), seg=12)
                b.cyl((x + 0.12, y - 0.03, z + 0.33), 0.035, 0.22, mat("#fbf5ea", 0.4), seg=8)
                for s in (-1, 1):
                    b.cyl((x + s * 0.07, y, z + 0.45), 0.04, 0.08, mat("#e88fa8"), 0.005, 6)
        else:  # kotak oleh-oleh bertumpuk
            for a in range(r.randint(2, 4)):
                bx(b, (x, y, z + 0.05 + a * 0.1), (0.34, 0.28, 0.09), mat(P[(i + a) % 6], 0.5))
                bx(b, (x, y, z + 0.05 + a * 0.1), (0.07, 0.285, 0.094), mat(P[(i + a + 3) % 6], 0.5))
    # isi rak belakang
    for z in (1.4, 1.9):
        for i in range(8):
            h = r.uniform(0.2, 0.36)
            bx(b, (-1.3 + i * 0.37, 2.25, z + h / 2), (0.27, 0.22, h), mat(r.choice(P), 0.6))
    if kind == "扇子":
        for i in range(5):
            x, z = -1.2 + i * 0.6, 1.72 + 0.12 * (i % 2)
            n = 12
            pts = [(x, 0.55, z)] + [(x + 0.32 * math.cos(math.pi * (0.08 + 0.84 * j / n)), 0.55 + 0.03 * (j % 2), z + 0.36 * math.sin(math.pi * (0.08 + 0.84 * j / n))) for j in range(n + 1)]
            b.poly(pts, [(0, j + 1, j + 2) for j in range(n)], mat(P[i], 0.6))
    if kind == "着物":
        for i, x in enumerate((-0.95, 0, 0.95)):
            c = mat(["#c8385a", "#3a5fae", "#e9a63c"][i], 0.8)
            bx(b, (x, 0.75, 1.62), (0.42, 0.08, 1.0), c)
            bx(b, (x, 0.75, 1.9), (0.86, 0.07, 0.42), c)
            bx(b, (x, 0.7, 1.6), (0.44, 0.04, 0.16), mat("#f7e2a8", 0.6))
            for q in range(5):
                b.ball((x + r.uniform(-0.17, 0.17), 0.7, r.uniform(1.2, 2.0)), 0.045, mat("#fff0f2"), (1, 0.3, 1), 6)
    return b.mesh("barang")


def nakamise():
    looks = [("#2f7d62", "#b3231c"), ("#b5311d", "#24406f"), ("#2f7d62", "#24406f"), ("#b5311d", "#4c7a3a")]
    shells = [shop_shell(*l) for l in looks]
    wares = {s[0]: goods(s[0], i) for i, s in enumerate(SHOPS)}
    puff = sakura_spray()
    b, w = Build(), mat("#3a2a22")
    for i in range(SHOP_N):
        y = SHOP_Y0 + SHOP_W * (i + 0.5)
        for side in (-1, 1):
            rz, x = -side * math.pi / 2, side * SHOP_X
            name, bg, fg = SHOPS[(i * 2 + (side > 0) * 5) % len(SHOPS)]
            copies(shells[(i * 3 + (side > 0)) % 4], [((x, y, 0), rz, 1)])
            copies(wares[name], [((x, y, 0), rz, 1)])
            if i < 9:  # papan jauh terlalu kecil untuk dibaca
                n = len(name)
                h = min(2.0, 0.44 * n + 0.2)
                sy = y - SHOP_W / 2 + 0.12
                sign(name, (side * (SHOP_X - 0.66), sy, 4.05), 0.62, h, bg, fg, kind="brush", vertical=True, glow=0.28, depth=0.14, frame="#2a1a14", pad=0.12)
                bx(b, (side * (SHOP_X - 0.3), sy, 4.05 + h / 2 - 0.15), (0.7, 0.05, 0.05), w)
                sign(name, (side * (SHOP_X - 0.12), y, 3.93), 2.5, 0.78, bg, fg, rz=rz, kind="brush", glow=0.2, depth=0.12, frame=GOLD)
            copies(puff, [((side * (SHOP_X - 0.28), y + SHOP_W / 2 - 0.25, 3.45), rz, 1.0)])
    # atap genteng panjang per deret
    L = SHOP_W * SHOP_N
    ym = SHOP_Y0 + L / 2
    for side in (-1, 1):
        xc = side * (SHOP_X + 2.0)
        roof(b, (xc, ym, 4.72), 2.6, L / 2 + 0.4, 1.15, 2.58, gable=False, p=1.15, lift=0.05, gap=0.36, th=0.12, over=0.55, k=0.7, tile="#454d58", tile2="#69727f", raft=False)
        bx(b, (xc, ym, 5.95), (0.5, L - 4, 0.3), mat("#454d58"))
        bx(b, (side * (SHOP_X + 4), ym, 2.4), (0.2, L, 4.8), mat("#cdbfa8"))
        for i in range(SHOP_N // 2):  # dinding pembatas kecil di atap (uadatsu)
            bx(b, (xc, SHOP_Y0 + 3 + i * 7, 5.45), (4.2, 0.16, 0.6), mat("#c9b596"))
            bx(b, (xc, SHOP_Y0 + 3 + i * 7, 5.88), (4.4, 0.34, 0.12), mat("#454d58"))
    b.done("deret-kios")
    # untaian lentera melintang
    lm = Build()
    lantern(lm, (0, 0, -0.3), 0.21, 0.44, mat(RED, 0.6, emit=0.6), ribs=8, seg=18)
    lw = Build()
    lantern(lw, (0, 0, -0.3), 0.21, 0.44, mat("#ffe3b0", 0.6, emit=0.85), ribs=8, seg=18)
    lm, lw, wire = lm.mesh("lampion"), lw.mesh("lampion"), Build()
    for j in range(14):
        y = SHOP_Y0 + 2.6 + j * 3.5
        sag = lambda x: 5.35 - 0.45 * (1 - (x / 2.9) ** 2)
        tube(wire, [(x * 2.9 / 6, y, sag(x * 2.9 / 6)) for x in range(-6, 7)], 0.014, mat(BLACK), 5)
        copies(lm, [((x, y, sag(x)), 0, 1) for x in (-2.0, 0.0, 2.0)])
        copies(lw, [((x, y, sag(x)), 0, 1) for x in (-1.0, 1.0)])
    wire.done("kabel")


# ---------- pohon, jalan, kota ----------
def sakura_spray():
    b, r = Build(), random.Random(5)
    for i in range(5):
        a = -0.9 + i * 0.45
        e = (math.sin(a) * 0.6, -0.35 - 0.2 * math.cos(a), 0.35 - abs(a) * 0.35)
        tube(b, [(0, 0, 0), (e[0] * 0.5, e[1] * 0.6, e[2] + 0.1), e], [0.022, 0.016, 0.01], mat("#5a3826"), 5)
        for j in range(11):
            t = r.uniform(0.35, 1.05)
            b.ball((e[0] * t + r.uniform(-0.08, 0.08), e[1] * t + r.uniform(-0.08, 0.08), e[2] * t + r.uniform(-0.08, 0.1)), r.uniform(0.04, 0.075), mat(r.choice(["#f7b6c8", "#fbd3dc", "#ef94b0"]), 0.8), seg=7)
    return b.mesh("sakura")


def tree(cols, seed, h=6.0, trunk="#4f362a"):
    b, r = Build(), random.Random(seed)
    m = mat(trunk, 0.9)
    tube(b, [(0, 0, 0), (0.1, 0.05, h * 0.2), (-0.05, 0, h * 0.42)], [0.26, 0.19, 0.16], m)
    for i in range(6):
        a = i * 1.05 + r.uniform(-0.2, 0.2)
        R = h * r.uniform(0.22, 0.34)
        e = (math.cos(a) * R, math.sin(a) * R, h * r.uniform(0.55, 0.75))
        tube(b, [(-0.05, 0, h * 0.38), (e[0] * 0.5, e[1] * 0.5, h * 0.52), e], [0.14, 0.09, 0.05], m, 6)
    for i in range(170):
        a, q, zz = r.uniform(0, 6.283), r.uniform(0.15, 1) ** 0.5, r.uniform(-1, 1)
        R = h * 0.42 * q * math.sqrt(1 - zz * zz * 0.8)
        s = r.uniform(0.045, 0.085) * h
        b.ball((math.cos(a) * R, math.sin(a) * R, h * 0.72 + zz * h * 0.24), s, mat(cols[min(len(cols) - 1, int((zz + 1) / 2 * len(cols) * r.uniform(0.7, 1.2)))], 0.9), (1, 1, 0.8), 8)
    return b.mesh("pohon")


def stone_lantern():
    b, m, g = Build(), mat("#9b958c", 0.85), mat("#ffd08a", 0.6, emit=1.1)
    b.cyl((0, 0, 0.12), 0.5, 0.24, m, 0.42, 6, smooth=False).cyl((0, 0, 0.8), 0.17, 1.2, m, seg=14).cyl((0, 0, 1.45), 0.26, 0.16, m, 0.42, 6, smooth=False)
    b.cyl((0, 0, 1.73), 0.24, 0.4, g, seg=6, smooth=False)
    for i in range(6):
        a = i * math.pi / 3
        bx(b, (0.27 * math.cos(a), 0.27 * math.sin(a), 1.73), (0.09, 0.09, 0.42), m)
    b.cyl((0, 0, 2.05), 0.62, 0.26, m, 0.16, 6, smooth=False).ball((0, 0, 2.27), 0.13, m, (1, 1, 1.3), 10)
    return b.mesh("ishidoro")


def rickshaw(loc, rz):
    b = Build()
    blk, red, gold, wd = mat("#1a1518", 0.25, coat=0.6), mat("#c0202a", 0.6), mat(GOLD, 0.35, 0.8), mat("#5a3220", 0.5)
    for s in (-1, 1):
        ring = [(s * 0.62, 0.58 * math.cos(a), 0.6 + 0.58 * math.sin(a)) for a in (2 * math.pi * i / 28 for i in range(28))]
        tube(b, ring, 0.035, blk, 6, True)
        for i in range(0, 28, 2):
            tube(b, [(s * 0.62, 0, 0.6), ring[i]], 0.01, gold, 4)
        b.cyl((s * 0.62, 0, 0.6), 0.07, 0.12, gold, seg=12, axis="X")
        beam(b, (s * 0.42, 0.1, 0.72), (s * 0.4, -1.95, 0.8), 0.06, 0.07, blk)
        bx(b, (s * 0.46, 0.05, 1.12), (0.07, 0.62, 0.34), blk)
    b.cyl((0, 0, 0.6), 0.03, 1.24, blk, seg=8, axis="X")
    b.cyl((0, -1.93, 0.8), 0.035, 0.86, wd, seg=10, axis="X")
    bx(b, (0, 0.05, 0.86), (0.92, 0.7, 0.24), blk)
    bx(b, (0, -0.02, 1.02), (0.82, 0.56, 0.12), red)
    b.box((0, 0.36, 1.32), (0.86, 0.12, 0.72), red, rx=-0.15)
    bx(b, (0, -0.55, 0.55), (0.72, 0.4, 0.06), blk)
    n = 9  # tudung lipat
    pts = []
    for i in range(n + 1):
        a = math.radians(-15 + 115 * i / n)
        for x in (-0.52, 0.52):
            pts.append((x, 0.42 - 0.78 * math.sin(a) * 0.9 + 0.08, 1.35 + 0.72 * math.cos(a) if i else 1.45))
    pts = [(x, 0.5 - 0.95 * (i // 2) / n, 1.55 + 0.62 * math.sin(math.pi * (0.12 + 0.6 * (i // 2) / n))) for i, (x, _, _) in enumerate(pts)]
    b.poly(pts, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], mat("#a81a22", 0.7))
    for i in range(0, n + 1, 3):
        for x in (0, 1):
            beam(b, (pts[2 * i + x][0], 0.3, 1.3), pts[2 * i + x], 0.03, 0.03, gold)
    b.done("jinrikisha", loc, rz)


def paving(name, c1, c2, mortar, w, h, rough=0.7):
    """Ubin batu dengan nat: tekstur bata di koordinat dunia."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p, t, g = nt.nodes["Principled BSDF"], nt.nodes.new("ShaderNodeTexBrick"), nt.nodes.new("ShaderNodeNewGeometry")
    for k, v in (("Color1", rgba(c1)), ("Color2", rgba(c2)), ("Mortar", rgba(mortar)), ("Scale", 1.0), ("Mortar Size", 0.018), ("Brick Width", w), ("Row Height", h)):
        t.inputs[k].default_value = v
    nt.links.new(g.outputs["Position"], t.inputs["Vector"])
    nt.links.new(t.outputs["Color"], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = rough
    return m


def ground():
    b = Build()
    bx(b, (0, 250, -0.3), (900, 700, 0.5), mat("#8f7f78", 0.9))
    bx(b, (0, -40, -0.08), (120, 53.0, 0.1), mat("#4a4850", 0.75))
    bx(b, (0, -3.4, -0.02), (120, 20.2, 0.14), paving("trotoar", "#b8a793", "#a39380", "#6d6057", 0.9, 0.6))
    bx(b, (0, 39, -0.03), (12, 66, 0.13), paving("nakamise", "#b5a899", "#978a7e", "#5f554d", 1.2, 0.6, 0.5))
    bx(b, (0, 100, -0.03), (90, 60, 0.12), paving("halaman", "#bfb09c", "#aa9c8a", "#776a5e", 1.8, 1.2))
    wl = mat("#efe9df", 0.7)
    for i in range(12):
        bx(b, (-8.8 + i * 1.6, -17.2, -0.025), (0.8, 4.4, 0.02), wl)
    bx(b, (0, -13.6, 0.0), (120, 0.35, 0.2), mat("#c9c0b4", 0.8))
    for s in (-1, 1):
        bx(b, (s * 1.5, 1.5, 0.056), (0.12, 26, 0.012), mat("#6b5f57"))
        for i in range(5):  # tiang pembatas batu di trotoar
            x = s * (5.6 + i * 1.5)
            b.cyl((x, -12.6, 0.4), 0.13, 0.75, mat("#8b847c", 0.8), seg=12)
            b.ball((x, -12.6, 0.8), 0.15, mat("#8b847c", 0.8), seg=10)
    b.done("tanah")


def building(b, r, x, y, w, d, h, haze=0.0):
    pal = ["#d9c3a5", "#c79f86", "#b98f7b", "#e3d5bf", "#a58c86", "#c9b3a8", "#9c7d6d"]
    hz = Vector(rgba("#e6a08a")[:3])
    M = lambda c, **k: mat(tuple(Vector(rgba(c)[:3]).lerp(hz, haze)), 0.85, **k)
    c = r.choice(pal)
    bx(b, (x, y, h / 2), (w, d, h), M(c))
    fl, lit, dark = max(1, int(h / 3)), mat("#ffcf87", 0.6, emit=0.9), M("#59586c")
    for f in range(fl):
        z = (f + 0.55) * h / fl
        for s, n in ((0, max(2, int(w / 1.7))), (-1, max(2, int(d / 1.9))), (1, max(2, int(d / 1.9)))):
            for i in range(n):
                m = lit if r.random() < 0.38 else dark
                q = (i + 0.5) / n - 0.5
                if s == 0:
                    bx(b, (x + q * w, y - d / 2, z), (w / n * 0.6, 0.12, h / fl * 0.48), m)
                else:
                    bx(b, (x + s * w / 2, y + q * d, z), (0.12, d / n * 0.6, h / fl * 0.48), m)
    if haze == 0 and h < 8 and r.random() < 0.7:
        roof(b, (x, y, h), w / 2 + 0.5, d / 2 + 0.5, min(w, d) * 0.3, min(w, d) / 2 + 0.45, gable=False, p=1.05, lift=0.05, gap=0.5, th=0.15, over=0.5, k=0.7, tile=r.choice(["#4a525d", "#5c4a45", "#3f5a58"]), tile2=r.choice(["#6a7380", "#7d665e"]), raft=False)
    else:
        bx(b, (x, y, h + 0.15), (w + 0.3, d + 0.3, 0.3), M("#8f7d78"))
        if haze < 0.3:
            b.cyl((x + w * 0.2, y, h + 1.0), 0.6, 1.3, M("#a9a6a8"), seg=12)
            for i in range(3):
                bx(b, (x - w * 0.3 + i * 1.1, y - d * 0.2, h + 0.65), (0.8, 0.6, 0.7), M("#cfc9c4"))


def city():
    r, b = random.Random(11), Build()
    for side in (-1, 1):
        for col in range(6):
            x = side * (11.5 + col * 8.2)
            y = 6.0
            while y < 66:
                d = r.uniform(5.5, 8)
                h = r.uniform(4.2, 6.6) if col < 2 else r.uniform(5, 9 + col)
                building(b, r, x + r.uniform(-0.4, 0.4), y + d / 2, r.uniform(6, 7.2), d, h)
                y += d + r.uniform(0.7, 1.4)
    b.done("kota-dekat")
    b = Build()
    for i in range(110):
        y = r.uniform(165, 290)
        x = r.uniform(-0.75, 0.75) * y
        building(b, r, x, y, r.uniform(9, 16), r.uniform(8, 12), r.uniform(12, 30) + (8 if abs(x) > 60 else 0), 0.35 + 0.35 * (y - 165) / 125)
    b.done("kota-jauh")
    # bangunan tinggi pengapit gerbang di shot pertama
    b = Build()
    for s, h in ((-1, 10.5), (1, 12)):
        building(b, r, s * 13.4, 1.5, 9.6, 6, h)
    b.done("pengapit")


def trees():
    pink = ["#d9708f", "#ee94ad", "#f7b3c5", "#fdd3dc"]
    green = ["#3f6b34", "#5a8a3c", "#7ba548", "#a3bd55"]
    p1, p2, g1, g2 = tree(pink, 1), tree(pink, 2, 5.0), tree(green, 3, 7.0), tree(green, 4, 5.5)
    copies(p1, [((-8.3, -4.6, 0), 0.4, 1.0), ((8.9, -3.2, 0), 2.1, 0.95), ((-12.5, 72.5, 0), 0, 1.5), ((13.5, 73, 0), 1.7, 1.5), ((-30, 80, 0), 1, 1.8)])
    copies(p2, [((-14.5, 77.5, 0), 0.3, 1.5), ((16.5, 80, 0), 1.2, 1.7), ((-24, 76, 0), 2.2, 1.7), ((24, 77, 0), 3, 1.8)])
    r = random.Random(8)
    copies(g1, [((s * r.uniform(20, 44), 84 + i * 4.5, 0), i, r.uniform(1.2, 1.7)) for i in range(11) for s in ((-1.35, 1) if i > 1 else (1,))])
    copies(g2, [((s * (27 + 4 * i), 73 + 2 * (i % 2), 0), i * 1.3, 1.5) for i in range(5) for s in (-1, 1)])
    sl = stone_lantern()
    copies(sl, [((s * 6.6, -4.6, 0), 0, 1.1) for s in (-1, 1)] + [((s * (6 + 3 * i), 70, 0), 0, 1.5) for i in range(3) for s in (-1, 1)])


# ---------- orang ----------
KIMONO = [("#5a4fb0", "#f0b53a"), ("#d9557a", "#fbe3b0"), ("#2f7f8f", "#e8694a"), ("#f0a9b8", "#7a2f55"), ("#e7dcc6", "#b3231c"), ("#2b3a67", "#d9a441"), ("#d8722e", "#2f4f6f")]
TOPS = ["#3b6ea8", "#e9e2d4", "#d8443c", "#3f7d5c", "#f0b53a", "#5b5f73", "#c97b9a", "#7fb0c9"]
BOTT = ["#2a2d3a", "#4a4a5c", "#6b5a48", "#33506b"]


def people():
    """Tiap orang hanya ada di shot-nya. (shot, jalur, kimono?) dengan laju sekitar 1 m/detik."""
    W = [
        # shot 1: depan gerbang; jalur x terpisah supaya tidak bertabrakan
        (0, [(-1.5, -9.0), (-1.4, -5.4)], 1), (0, [(-0.75, -9.1), (-0.65, -5.5)], 1), (0, [(1.35, -4.6), (1.45, -8.3)], 0), (0, [(0.5, 3.5), (0.6, 0.0)], 0),
        (0, [(-0.6, 1.5), (-0.6, 5.0)], 1), (0, [(1.4, 6.5), (1.4, 3.0)], 0), (0, [(-3.0, -5.4)], 0, 2.6), (0, [(-3.7, -7.2)], 1, 0.3), (0, [(-4.5, -7.3)], 0, 0.0),
        (0, [(2.55, -6.3)], 1, 0.5), (0, [(-7.4, -10.2), (-3.9, -10.4)], 0), (0, [(6.9, -9.9), (3.4, -10.0)], 1), (0, [(4.35, -8.45)], 2, -0.5),
        (0, [(-1.75, -15.8), (-1.65, -12.3)], 1), (0, [(1.9, -11.6), (1.8, -14.6)], 1),
        # shot 2: kerumunan Nakamise
        (1, [(-0.75, 19.0), (-0.8, 21.7)], 1), (1, [(-1.5, 19.3), (-1.55, 22.0)], 1), (1, [(1.2, 24.6), (1.25, 21.6)], 0), (1, [(0.45, 27.0), (0.45, 24.0)], 1), (1, [(-1.6, 27.5), (-1.7, 24.8)], 0),
        (1, [(2.15, 20.6)], 0, 1.9), (1, [(-2.25, 24.0)], 1, -1.9), (1, [(1.65, 28.5), (1.6, 31.3)], 0), (1, [(-0.4, 29.0), (-0.4, 31.8)], 1), (1, [(-1.2, 34.5), (-1.2, 31.7)], 0),
        (1, [(0.7, 36), (0.7, 33.2)], 1), (1, [(2.2, 26.2)], 1, 1.7), (1, [(-2.2, 30.3)], 0, -1.6), (1, [(1.5, 39.5), (1.5, 36.8)], 0), (1, [(-0.3, 40), (-0.3, 37.2)], 0), (1, [(-1.7, 38), (-1.7, 40.8)], 1),
        (1, [(0.6, 44), (0.6, 41.2)], 1), (1, [(-1.0, 47), (-1.0, 44.2)], 0), (1, [(1.6, 47), (1.6, 49.8)], 0),
    ]
    r = random.Random(21)
    for i in range(26):  # shot 3: jalan dilihat dari atas, tiap orang di petak sendiri
        y, x = 33 + i * 1.5, (-1.7, 0.2, 1.7, -0.7, 1.0)[i % 5]
        up = i % 5 in (1, 4)
        W.append((2, [(x, y), (x, y + (2.6 if up else -2.6))], int(r.random() < 0.35)))
    walkers = []
    for i, (shot, path, kim, *face) in enumerate(W):
        f0, f1 = SHOTS[shot]
        kw = dict(seed=100 + i, scale=r.uniform(0.96, 1.08))
        if kim == 1:
            kw["kimono"], kw["top"] = KIMONO[i % len(KIMONO)]
            kw["style"] = r.choice(["bun", "bun", "short"])
        elif kim == 2:  # penarik becak
            kw.update(top="#1f3a6b", bottom="#20222c", style="cap")
        else:
            kw.update(top=TOPS[i % len(TOPS)], bottom=r.choice(BOTT), style=r.choice(["short", "long", "short", "cap"]), bag=r.choice([None, "#d8443c", "#3f5f7f", "#e0b04a"]))
        root = person(path, (f0, f1), face=face[0] if face else 0.0, **kw)
        if len(path) == 1 and kim != 2 and shot == 0:  # berdiri memotret: lengan terangkat memegang ponsel
            for ob in root.children:
                if ob.name.startswith("tangan"):
                    ob.rotation_euler = (-1.75, 0, -math.copysign(0.5, ob.location.x))
            Build().box((0, -0.42, 1.16), (0.2, 0.03, 0.12), mat(BLACK, 0.3)).done("ponsel", parent=root)
        for ob in root.children:
            for f, hid in ((1, f0 > 1), (f0, False), (f1 + 1, True)):
                ob.hide_render = hid
                ob.keyframe_insert("hide_render", frame=f)
        walkers.append((i, shot, path))
    # periksa jarak antarorang sepanjang shot
    for a in range(len(walkers)):
        for c in range(a):
            (i, s, p), (j, t, q) = walkers[a], walkers[c]
            if s == t:
                d = min(math.dist(Vector(p[0]).lerp(Vector(p[-1]), k / 20), Vector(q[0]).lerp(Vector(q[-1]), k / 20)) for k in range(21))
                if d < 0.55:
                    print(f"line AWAS orang {i} dan {j} berjarak {d:.2f} m")


def petals():
    """Kelopak sakura yang jatuh pelan di depan gerbang dan di Nakamise."""
    r, ms = random.Random(4), []
    for c in ("#fbc6d4", "#f59ab4"):
        ms.append(Build().poly([(0, -0.05, 0), (0.035, 0, 0.012), (0, 0.05, 0), (-0.035, 0, 0.012)], [(0, 1, 2), (0, 2, 3)], mat(c, 0.8)).mesh("kelopak"))
    for i in range(70):
        y = r.uniform(-17, -4) if i < 45 else r.uniform(18, 40)
        p = Vector((r.uniform(-6, 5) if i < 45 else r.uniform(-2.5, 2), y, r.uniform(2.5, 11)))
        ob = copies(ms[i % 2], [(p, 0, r.uniform(0.8, 1.4))])[0]
        for f in (1, FRAMES):
            k = f / FRAMES
            ob.location, ob.rotation_euler = p + Vector((2.2, 0.4, -4.5)) * k, (r.uniform(0, 3) + 9 * k, 7 * k, r.uniform(0, 6))
            ob.keyframe_insert("location", frame=f)
            ob.keyframe_insert("rotation_euler", frame=f)


# ---------- cahaya ----------
def dusk_sky():
    """Langit senja: jingga di cakrawala, merah muda, lalu biru; awan tipis; lebih hangat ke barat (-x)."""
    w = bpy.context.scene.world
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new
    co, sep, ramp = N("ShaderNodeTexCoord"), N("ShaderNodeSeparateXYZ"), N("ShaderNodeValToRGB")
    L(co.outputs["Generated"], sep.inputs[0])
    west = N("ShaderNodeMath")  # z + 0.1*x: sisi barat tampak "lebih rendah" sehingga lebih jingga
    west.operation = "MULTIPLY_ADD"
    L(sep.outputs["X"], west.inputs[0])
    west.inputs[1].default_value = 0.16
    L(sep.outputs["Z"], west.inputs[2])
    L(west.outputs[0], ramp.inputs[0])
    els = ramp.color_ramp.elements
    stops = [(0.0, "#ffc678"), (0.14, "#ffae6b"), (0.28, "#f99a80"), (0.42, "#d58fa3"), (0.6, "#8088bd"), (0.95, "#3c5fa6")]
    while len(els) < len(stops):
        els.new(0.5)
    for e, (p, c) in zip(els, stops):
        e.position, e.color = p, rgba(c)
    mp, no, cr, mix = N("ShaderNodeMapping"), N("ShaderNodeTexNoise"), N("ShaderNodeValToRGB"), N("ShaderNodeMix")
    mp.inputs["Scale"].default_value = (2.2, 2.2, 11)
    L(co.outputs["Generated"], mp.inputs[0])
    L(mp.outputs[0], no.inputs["Vector"])
    no.inputs["Detail"].default_value = 5
    cr.color_ramp.elements[0].position, cr.color_ramp.elements[1].position = 0.5, 0.72
    cr.color_ramp.elements[1].color = (0.75, 0.75, 0.75, 1)
    L(no.outputs[0], cr.inputs[0])
    mix.data_type = "RGBA"
    L(cr.outputs[0], mix.inputs["Factor"])
    L(ramp.outputs[0], mix.inputs[6])
    mix.inputs[7].default_value = rgba("#ffc9a0")
    bg, out = N("ShaderNodeBackground"), N("ShaderNodeOutputWorld")
    L(mix.outputs[2], bg.inputs[0])
    L(bg.outputs[0], out.inputs[0])
    return bg


def lights():
    bg = dusk_sky()
    la = bpy.data.lights.new("matahari", "SUN")
    la.angle = math.radians(2.5)
    ob = link(bpy.data.objects.new("matahari", la))
    ob.rotation_euler = Vector((0.62, 0.62, -0.40)).to_track_quat("-Z", "Y").to_euler()
    for f, e, c, sk in ((1, 11.0, "#ffc990", 1.35), (84, 10.5, "#ffc388", 1.35), (150, 10.0, "#ffb878", 1.35), (216, 8.0, "#ffa566", 1.2)):
        la.energy, la.color, bg.inputs["Strength"].default_value = e, rgba(c)[:3], sk
        la.keyframe_insert("energy", frame=f)
        la.keyframe_insert("color", frame=f)
        bg.inputs["Strength"].keyframe_insert("default_value", frame=f)
    vs = bpy.context.scene.view_settings
    vs.view_transform, vs.look, vs.exposure = "AgX", "AgX - Punchy", 0.55
    # cahaya lampion: satu panel lebar di bawah untaian lentera
    la = bpy.data.lights.new("lampion", "AREA")
    la.shape, la.size, la.size_y, la.energy, la.color = "RECTANGLE", 4.5, 52, 2600, rgba("#ffc890")[:3]
    ob = link(bpy.data.objects.new("lampion", la))
    ob.location, ob.visible_camera = (0, 36, 6.4), False


def build():
    reset()
    ground()
    kaminarimon()
    nakamise()
    hozomon()
    main_hall()
    pagoda()
    skytree()
    city()
    trees()
    rickshaw((4.45, -6.4, 0.05), 0.25)
    people()
    petals()
    lights()
    camera([
        dict(f=SHOTS[0], pos=((0, -26.0, 1.6), (0, -20.0, 1.6)), look=((0, 0, 7.4), (0, 0, 6.6)), lens=31),
        dict(f=SHOTS[1], pos=((-1.0, 13.0, 1.9), (-0.9, 15.4, 1.9)), look=((1.2, 40, 5.6), (1.3, 42, 5.8)), lens=27),
        dict(f=SHOTS[2], pos=((2.5, 24, 9), (1.5, 29, 16)), look=((-4.2, 85, 17), (-4.2, 85, 19)), lens=26),
    ])
    bloom(0.25, 1.4, 0.4)
