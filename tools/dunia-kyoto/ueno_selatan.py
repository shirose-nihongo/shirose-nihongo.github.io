"""Peta ueno: Taman Ueno selatan + Kolam Shinobazu. Posisi dari data asli (nyata.py, (c) OpenStreetMap contributors).

Kolam, tanggul, pulau Benten, jalan, rel, dan tapak gedung mengikuti data; ikon dibesarkan supaya terbaca."""
import math

import numpy as np
from PIL import Image, ImageDraw

import benda as b
import nyata
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, rng

K = nyata.KOTAK["ueno"]
LEBAR = K[1] - K[0]
# poros jalan sakura utama (meter), dari alun-alun selatan ke arah air mancur
SAKURA = [(30, -335), (31, -300), (31, -275), (31, -240), (30, -205), (26, -175), (19, -148), (11, -120), (8, -92)]
# tempat ikon (meter): tanpa pohon / gedung di sekitarnya
IKON = [(62, -292, 33), (-269, -252, 27), (0, -196, 38), (-14, -220, 24), (-213, -262, 48), (-194, -222, 16), (37, -373, 30), (101, -348, 16), (59, -336, 18)]


def P(p):
    return nyata.persen("ueno", p)


def G(x, y, yaw=0, skala=1, kelas="solid", jari=None, z=0):
    """benda di titik meter"""
    return rakit.G(*P((x, y)), yaw, skala, kelas, jari, z)


def W(p):
    """meter -> titik dunia di tanah"""
    return dunia(*P(p), 0)


def di_dalam(p, cincin):
    x, y, d = p[0], p[1], False
    for (ax, ay), (bx, by) in zip(cincin, cincin[-1:] + cincin[:-1]):
        if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
            d = not d
    return d


def jarak(p, garis):
    """jarak titik ke garis patah (meter)"""
    p, terbaik = np.array(p, float), 1e9
    for a, c in zip(garis, garis[1:]):
        a, v = np.array(a, float), np.subtract(c, a)
        t = np.clip(np.dot(p - a, v) / max(1e-6, np.dot(v, v)), 0, 1)
        terbaik = min(terbaik, np.linalg.norm(p - a - v * t))
    return terbaik


def tengah(q):
    return (sum(p[0] for p in q) / len(q), sum(p[1] for p in q) / len(q))


def tampak(q, sisa=25):
    return any(K[0] - sisa < x < K[1] + sisa and K[2] - sisa < y < K[3] + sisa for x, y in q)


def garis_tebal(t, jenis, titik, lebar, isi=255):
    """garis patah selebar `lebar` meter di lapisan tanah (piksel per meter sama ke dua arah)"""
    d, q = t._d(jenis), t._p([P(p) for p in titik])
    r = lebar / LEBAR * rakit.RW / 2
    d.line(q, fill=isi, width=max(1, int(2 * r)), joint="curve")
    for x, y in q:
        d.ellipse((x - r, y - r, x + r, y + r), fill=isi)


def pilih(data, syarat):
    return [o for o in data if len(o.get("garis", [])) > 1 and syarat(o["t"]) and tampak(o["garis"])]


# ---------------------------------------------------------------- tanah
def tanah(data):
    t = Tanah("rumput")
    air = pilih(data, lambda q: q.get("natural") in ("water", "wetland") or "water" in q)
    for o in air:
        if o.get("peran") != "inner":
            t.poli("air", [P(p) for p in o["garis"]])
    for o in air:   # pulau (pulau Benten dan gosong burung)
        if o.get("peran") == "inner":
            t.poli("air", [P(p) for p in o["garis"]], 0)
    # kota di luar taman: selatan dan timur (stasiun)
    for q in ([(52, -345), (106, -322), (240, -330), (240, -470), (20, -470), (35, -430)], [(96, -312), (135, -180), (175, -91), (240, -91), (240, -312)],
              [(-92, -325), (-54, -325), (-30, -400), (-10, -430), (-10, -470), (-96, -470)]):
        t.poli("beton", [P(p) for p in q])
    jalan = pilih(data, lambda q: q.get("highway") and q.get("tunnel") != "yes")
    for o in jalan:
        h, q = o["t"]["highway"], o["garis"]
        if h in ("secondary", "tertiary", "unclassified", "service"):
            lb = {"secondary": 17, "tertiary": 13}.get(h, 7)
            garis_tebal(t, "trotoar", q, lb + 7)
    for o in jalan:
        h, q = o["t"]["highway"], o["garis"]
        if h in ("secondary", "tertiary", "unclassified", "service"):
            lb = {"secondary": 17, "tertiary": 13}.get(h, 7)
            garis_tebal(t, "aspal", q, lb)
            if lb > 10:
                kota.garis_putus(t, [P(p) for p in q], 1.2, 1, .09)
        elif h == "pedestrian" and len(q) > 3 and q[0] == q[-1]:   # pelataran dan jalan lebar taman
            t.poli("ubin", [P(p) for p in q])
        elif h in ("footway", "pedestrian", "steps", "cycleway", "path"):
            dermaga = all(-300 < x < -262 and -285 < y < -212 for x, y in q)
            if not dermaga and o["t"].get("bridge") != "yes":
                garis_tebal(t, "air", q, 10, 0)   # tanggul / jalan lintas kolam
                garis_tebal(t, "ubin" if h != "footway" else "kerikil", q, 5.5)
    # jalan lintas utama ke pulau Benten dan tanggul kolam dibuat lapang
    for q in ([(-92, -231), (-134, -243), (-185, -256), (-197, -258)], [(-258, -249), (-232, -245), (-214, -250)]):
        garis_tebal(t, "air", q, 17, 0), garis_tebal(t, "ubin", q, 9)
    garis_tebal(t, "ubin", SAKURA, 17)
    lapak = [(-103, -224), (-135, -233.5), (-168, -243)]   # tempat warung di sisi jalan Benten
    garis_tebal(t, "air", lapak, 17, 0), garis_tebal(t, "ubin", lapak, 13)
    t.elips("ubin", *P((62, -293)), 3.6, 5)   # pelataran patung
    t.elips("ubin", *P((24, -370)), 4, 6)     # depan Keisei Ueno
    t.bangun(5000)


# ---------------------------------------------------------------- ikon
def balai_segi_delapan(g, z, r, tinggi_dinding, pintu=True):
    """badan segi delapan merah: tiang sudut, dinding putih, pintu shoji di sisi depan"""
    y = 0
    g.tiang("merah", 0, y, z, r, tinggi_dinding, n=8)
    sudut = [(math.cos(math.pi / 8 + i * math.pi / 4) * r, math.sin(math.pi / 8 + i * math.pi / 4) * r) for i in range(8)]
    for i, (a, c) in enumerate(zip(sudut, sudut[1:] + sudut[:1])):
        g.tiang("merah", a[0] * 1.03, a[1] * 1.03, z, .34, tinggi_dinding + .2)
        m = ((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)
        if m[1] < .5:
            rot = math.atan2(c[1] - a[1], c[0] - a[0])
            depan = pintu and abs(m[0]) < .5
            g.kotak("shoji" if depan else "putih", m[0] * 1.015, m[1] * 1.015, z + (.2 if depan else 1), r * .56, .16, tinggi_dinding - (.6 if depan else 1.7), rot=rot)
            for k in (-.14, 0, .14):
                g.kotak("merah", m[0] * 1.03 + math.cos(rot) * k * r, m[1] * 1.03 + math.sin(rot) * k * r, z + .5, .14, .14, tinggi_dinding - .9, rot=rot)


def benten():
    """Shinobazunoike Bentendo: segi delapan merah beratap hijau bertingkat"""
    bahan("tembaga", "#3f9a7c", .6, .12)
    bahan("tembagatua", "#2c705b", .6, .1)
    r = 7.2
    g = G(-213, -268, 0, 1, "occ", (4.6, 4.6))
    g.tiang("batu", 0, 0, 0, r + 2.2, .5, n=8), g.tiang("batumuda", 0, 0, .5, r + 1.2, .7, n=8)
    balai_segi_delapan(g, 1.2, r, 4.8)
    for z, bawah, atas, h in ((6, r + 3.6, 4.6, 3.2), (11.2, 6.8, .5, 4.4)):
        g.tiang("tembagatua", 0, 0, z, bawah, .5, n=8)
        g.tiang("tembaga", 0, 0, z + .5, bawah - .2, h * .45, (bawah + atas) / 2 - .9, 8)
        g.tiang("tembaga", 0, 0, z + .5 + h * .45, (bawah + atas) / 2 - .9, h * .55, atas, 8)
        for i in range(8):   # rusuk bubungan emas di ujung atap
            a = math.pi / 8 + i * math.pi / 4
            c, s = math.cos(a), math.sin(a)
            g.tabung("tembagatua", [(c * atas, s * atas, z + .5 + h), (c * ((bawah + atas) / 2 - .9), s * ((bawah + atas) / 2 - .9), z + .6 + h * .45), (c * bawah, s * bawah, z + .7)], .26, 6)
            g.gumpal("emas", c * bawah, s * bawah, z + .8, .34, 1, 0, 4)
        if z == 6:
            balai_segi_delapan(g, 9.4, 4.4, 1.8, False)
    g.tiang("emas", 0, 0, 15.6, .9, .6, n=12), g.gumpal("emas", 0, 0, 17, .95, 1.15, 0, 10), g.tiang("emas", 0, 0, 17.6, .2, 1.2, .02)
    # serambi depan + papan nama
    y = -r - 1.6
    for a in (-3, 3):
        g.tiang("merah", a, y - 1, .5, .34, 4.6)
    g.kotak("merah", 0, y - 1, 4.7, 7, .5, .6)
    g.atap("pelana", 8.4, 4.2, 1.4, 5.3, y=y - .2, m="tembaga", nok="tembagatua", naik=.5, rusuk=.7, tebal=.3)
    g.kotak("emas", 0, y - 1.35, 3.6, 4.8, .15, 1.6), g.kotak("kayutua", 0, y - 1.45, 3.72, 4.5, .15, 1.36), g.tulis("弁天堂", 0, y - 1.6, 4.4, 1.15, "emas")
    for i in range(3):
        g.kotak("batumuda", 0, y - 2 - i * .7, .9 - i * .3, 6, .8, .3)
    g.selesai()
    # aula samping kecil (Daikokuten) di utara
    g = G(-189, -227, 0, 1, "occ", (2.4, 2))
    g.kotak("batumuda", 0, 2.5, 0, 7.4, 5.6, .5), g.kotak("merah", 0, 2.5, .5, 6.2, 4.6, 3.4), g.kotak("shoji", 0, .15, .8, 2.6, .12, 2.4)
    g.atap("irimoya", 9, 7.4, 2.8, 3.9, y=2.5, m="tembaga", nok="tembagatua", naik=.8)
    g.selesai()
    for x, y_ in ((-233, -282), (-192, -282)):
        b.lentera(*P((x, y_)), 1.15)
    for x, y_, m in ((-252, -228, "sakura"), (-236, -215, "daun")):
        b.matsu(*P((x, y_)), .7) if m == "daun" else b.pohon(*P((x, y_)), kota.pohon_musim(m), .7)
    # warung di sepanjang jalan lintas menuju Benten
    for x, y_, w, isi in ((-112, -228, "#c8402f", "buah"), (-138, -234, "#2f6a8a", "ikan"), (-163, -241, "#e08a2a", "sayur")):
        b.kios(*P((x, y_)), w, isi, s=.68)
    b.torii(*P((-97, -233)), .9, 62)
    b.nobori(*P((-179, -246)), "#c8402f", "弁天")


def kiyomizu():
    """Kiyomizu Kannon-do: balai merah dengan panggung kayu bertiang menghadap kolam, dan tsuki no matsu"""
    g = G(3, -196, 0, 1, "solid")
    z = 4.4
    # panggung: melebar ke barat (arah kolam) dan ke depan
    for x in np.linspace(-11.2, 6, 8):
        for y in (-2.6, 1.4, 5.4):
            g.tiang("batu", x, y, 0, .55, .4), g.tiang("merah", x, y, .3, .36, z - .3)
        g.kotak("merah", x, 1.4, 2.2, .3, 8.4, .3)
    for y in (-2.6, 1.4):
        g.kotak("merah", -2.6, y, 2.2, 17.4, .3, .3)
    for x in np.linspace(-11.2, 6, 8)[:-1]:
        g.tabung("merah", [(x, -2.7, .5), (x + 2.45, -2.7, 2.2)], .12, 5), g.tabung("merah", [(x + 2.45, -2.7, .5), (x, -2.7, 2.2)], .12, 5)
    g.kotak("merah", -2.6, 2, z - .3, 18.6, 10.6, .4), g.kotak("papan", -2.6, 2, z + .1, 18.2, 10.2, .25)
    # pagar panggung
    pagar = [(-11.7, 6.8), (-11.7, -3.1), (6.5, -3.1), (6.5, 6.8)]
    for (ax, ay), (cx, cy) in zip(pagar, pagar[1:]):
        n = int(math.hypot(cx - ax, cy - ay) / 1.5) + 1
        for i in range(n + 1):
            g.tiang("merah", ax + (cx - ax) * i / n, ay + (cy - ay) * i / n, z + .3, .17, 1.4, n=6)
        for h in (.95, 1.7):
            g.tabung("merah", [(ax, ay, z + h), (cx, cy, z + h)], .15, 6)
    # balai
    w, d, y0 = 11, 6.4, 1
    g.kotak("putih", 0, y0 + d / 2, z + .3, w, d, 4)
    for a in np.linspace(-w / 2, w / 2, 6):
        g.tiang("merah", a, y0 - .12, z + .3, .3, 4.1)
    for h in (.5, 3.2):
        g.kotak("merah", 0, y0 - .1, z + h, w + .4, .3, .36)
    for a in (-2.2, 0, 2.2):
        g.kotak("shoji", a, y0 - .08, z + .8, 1.8, .14, 2.4), g.kotak("kayutua", a, y0 - .18, z + .8, .1, .1, 2.4)
    g.atap("irimoya", w + 6, d + 5.4, 4.6, z + 4.3, y=y0 + d / 2, naik=1.2, lekuk=.55)
    g.kotak("emas", 0, y0 - 2.4, z + 3.35, 6.6, .18, 1.5), g.kotak("kayutua", 0, y0 - 2.52, z + 3.46, 6.35, .14, 1.28), g.tulis("清水観音堂", 0, y0 - 2.66, z + 4.1, .95, "emas")
    for i in range(9):   # tangga di sisi timur
        g.kotak("batumuda", 7.2 + i * .55, -1, z - .2 - i * .5, .7, 3.2, .4)
    for a in (-10, 4.6):
        b.lampion(g, a, -3.4, z - .2, "lampion", .6)
    g.selesai()
    # pinus bulat "tsuki no matsu": dahan melingkar tegak seperti bulan
    g = G(-14, -222, 0, 1, "occ", (1.6, 1))
    g.kotak("batumuda", 0, 0, 0, 6, 2.2, .35)
    g.tabung("batang", [(2.9, 0, 0), (3.6, 0, 1.6), (2.8, 0, 3.2), (2.1, 0, 3.6)], [.75, .55, .45, .36], 9)
    R, cz = 3, 5.7
    lingkar = [(math.cos(a) * R, 0, cz + math.sin(a) * R) for a in np.linspace(-.75, -.75 + 2 * math.pi, 30)]
    g.tabung("batang", lingkar, .34, 8)
    pusat = [(x * 1.04, 0, cz + (z_ - cz) * 1.04) for x, _, z_ in lingkar[2::2]] + [(3.9, 0, 4), (-.4, 0, 9.3), (.8, 0, 9.1)]
    for q in pusat:
        g.gumpal("matsu", *q, .62, .6, .12, 6)
    g.daun("matsu", pusat, [.75] * len(pusat), 1400, .24, .6)
    g.selesai()


def saigo():
    """patung perunggu Saigo Takamori berkimono santai bersama anjingnya"""
    bahan("perunggu", "#4f6b5c", .45, .12, logam=.35)
    g = G(63, -292, 0, 1.3, "occ", (3.6, 2.4))
    g.kotak("batu", 0, 1, 0, 8, 5.4, .6), g.kotak("batumuda", 0, 1, .6, 6.4, 4.2, .5)
    g.kotak("batumuda", 0, 1, 1.1, 4.8, 3.2, 3.2), g.kotak("batu", 0, 1, 4.3, 5.4, 3.8, .45)
    g.kotak("perunggu", 0, -.65, 2, 3.4, .12, 1.3), g.tulis("西郷隆盛", 0, -.78, 2.65, .72, "emas")
    z = 4.75
    for a in (-.55, .55):   # kaki + sandal
        g.kotak("perunggu", a - .3, .8, z, .75, 1.3, .35), g.tiang("perunggu", a - .3, 1.1, z + .3, .38, 1.2)
    g.tiang("perunggu", -.3, 1.1, z + 1.3, 1.5, 2.6, 1.05, 14)            # bawah kimono
    g.tiang("perunggu", -.3, 1.1, z + 3.9, 1.12, .5, n=14)                # sabuk obi
    g.tiang("perunggu", -.3, 1.1, z + 4.4, 1.05, 1.9, 1.3, 14)            # badan tegap
    g.gumpal("perunggu", -.3, 1.1, z + 6.3, 1.3, .55, .02, 10)
    g.gumpal("perunggu", -.3, 1, z + 7.8, .95, 1.08, .02, 10)             # kepala
    for a in (-.34, .34):
        g.gumpal("hitam", -.3 + a, .12, z + 7.9, .1, 1, 0, 4), g.kotak("hitam", -.3 + a, .1, z + 8.18, .45, .08, .13)
    g.tabung("perunggu", [(-1.5, 1.1, z + 6.1), (-2.2, .7, z + 4.8), (-1.7, .1, z + 4)], [.46, .36, .26], 8)
    g.tabung("perunggu", [(.9, 1.1, z + 6.1), (1.6, .8, z + 4.8), (1.5, .2, z + 3.9)], [.46, .36, .26], 8)
    # anjing Tsun
    x = 1.9
    for a in (-.45, .45):
        g.tiang("perunggu", x + a, -.1, z, .17, 1), g.tiang("perunggu", x + a, .8, z, .17, 1)
    g.tabung("perunggu", [(x, -.3, z + 1.3), (x, .9, z + 1.25)], [.62, .5], 10)
    g.tabung("perunggu", [(x, -.1, z + 1.5), (x + .1, -.5, z + 2.3)], [.34, .3], 8)
    g.gumpal("perunggu", x + .12, -.6, z + 2.55, .46, 1, .02, 8), g.gumpal("perunggu", x + .12, -1, z + 2.4, .24, .9, 0, 6)
    for a in (-.24, .24):
        g.tiang("perunggu", x + .12 + a, -.5, z + 2.85, .15, .5, .02, 6)
    g.tabung("perunggu", [(x, .9, z + 1.5), (x + .1, 1.4, z + 2), (x, 1.3, z + 2.5)], [.17, .14, .1], 6)
    g.tabung("hitam", [(1.5, .2, z + 3.9), (x, -.4, z + 2.1)], .05, 4)
    g.selesai()
    g = G(50, -258, 0, 1, "occ", (1.4, 1))   # nisan Shogitai
    g.kotak("batu", 0, 0, 0, 3.4, 2, .5), g.kotak("batumuda", 0, 0, .5, 2.4, 1.3, .6), g.kotak("batugelap", 0, 0, 1.1, 1.6, .7, 3.6)
    g.tulis("戦死之墓", 0, -.45, 2.9, .34, "putih"), g.selesai()


def perahu():
    """perahu angsa di Boat Pond + dermaga dan loket sewa"""
    for x, y, m, yaw in ((-335, -232, "nasi", 0), (-383, -268, "sakura", 180), (-318, -300, "kuningcat", 20), (-374, -338, "nasi", 180), (-318, -390, "nasi", -15), (-386, -222, "kuningcat", 0)):
        g = G(x, y, yaw, 1.25, "hias")
        g.gumpal("nasi", 0, 0, .1, 2.2, .52, .02, 14)
        g.kotak(m, .25, 0, .9, 1.9, 1.7, .35), g.kotak(m, .35, 0, 2.9, 2.3, 2.1, .22)
        for p in (-.6, 1.3):
            for q in (-.75, .75):
                g.tiang("logam", p, q, 1.1, .08, 1.8)
        for q in (-1, 1):   # sayap
            g.gumpal("nasi", .6, q * 1.25, .8, 1.05, .6, .02, 8)
        g.tabung("nasi", [(-1.7, 0, .6), (-2.45, 0, 1.6), (-2.05, 0, 2.7), (-2.35, 0, 3.6), (-2.75, 0, 3.7)], [.6, .38, .3, .3, .42], 10)
        g.tabung("jingga", [(-3, 0, 3.7), (-3.75, 0, 3.4)], [.24, .04], 8)
        g.gumpal("karet", -2.85, -.36, 3.9, .1, 1, 0, 5)
        g.selesai()
    g = G(-274, -247, 0, 1, "lantai")   # dermaga kayu
    X0, Y0 = W((-274, -247))
    for k, (a, c) in enumerate((((-280, -215), (-274, -282)), ((-291, -274), (-273, -276)), ((-274, -244), (-264, -243)), ((-274, -256), (-264, -255)))):
        (ax, ay), (cx, cy) = W(a), W(c)
        g.kotak("kayumuda", (ax + cx) / 2 - X0, (ay + cy) / 2 - Y0, -.15, math.hypot(cx - ax, cy - ay), 1.6, .45 + k * .03, rot=math.atan2(cy - ay, cx - ax))
        for i in range(5):
            g.tiang("kayutua", ax + (cx - ax) * i / 4 - X0, ay + (cy - ay) * i / 4 - Y0, -1.6, .24, 2.4)
    g.selesai()
    g = G(-269, -254, 0, .9, "occ", (3.8, 1.8))
    g.kotak("krem", 0, 1.5, 0, 7.6, 3.6, 3.4), g.kotak("karet", 0, -.35, 1.3, 4.6, .12, 1.5)
    g.atap("limas", 9.6, 5.8, 1.8, 3.4, y=1.5, m="atapbata", nok="atapbata", naik=.3)
    g.kotak("nasi", 0, -1.45, 2.3, 6.6, .2, 1.3), g.tulis("貸しボート", 0, -1.6, 2.95, 1.05, "biru")
    g.selesai()


def teratai(data, halangan):
    """hamparan teratai di kolam selatan (Hasu-ike), mengikuti bentuk air aslinya"""
    kolam = [o for o in data if o["t"].get("name") == "不忍池" and o.get("garis")]
    luar = [o["garis"] for o in kolam if o.get("peran") == "outer"]
    dalam = [o["garis"] for o in kolam if o.get("peran") == "inner"]
    perahu_ = [o["garis"] for o in data if o["t"].get("name") == "ボート池" and o.get("peran") == "outer"]
    bahan("daunhasu", "#4f9a4a", .85, .2, .5)
    bahan("daunhasu2", "#79b650", .85, .2, .5)
    bahan("daunkering", "#a8894a", .9, .2, .5)
    daun = {"gugur": ("daunhasu2", "daunkering"), "dingin": ("daunkering", "daunkering")}.get(rakit.MUSIM, ("daunhasu", "daunhasu2"))
    g = G(-160, -340, 0, 1, "hias")
    X0, Y0 = W((-160, -340))
    for x in np.arange(-268, -85, 6.6):
        for y in np.arange(-452, -198, 6.6):
            p = (x + rng.uniform(-2.6, 2.6), y + rng.uniform(-2.6, 2.6))
            if not any(di_dalam(p, q) for q in luar) or any(di_dalam(p, q) for q in dalam + perahu_) or any(jarak(p, q) < 9 for q in halangan):
                continue
            if rng.random() < .1:
                continue   # celah air di antara rumpun
            X, Y = W(p)
            X, Y = X - X0, Y - Y0
            if rakit.MUSIM == "dingin":
                for _ in range(2):
                    a, c = X + rng.uniform(-.6, .6), Y + rng.uniform(-.6, .6)
                    g.tabung("daunkering", [(a, c, -1), (a + .1, c, .3), (a + rng.uniform(-.7, .7), c, .1)], .09, 4)
                continue
            r = rng.uniform(.7, 1.15)
            z = rng.uniform(-.45, .1)
            g.tiang(daun[int(rng.random() < .4)], X, Y, z, r * .35, .22, r, 9)
            acak = rng.random()
            if rakit.MUSIM != "gugur" and acak < (.22 if rakit.MUSIM == "panas" else .09):
                g.tiang("daunhasu", X, Y, z, .07, 1.2, n=4)
                g.gumpal("sakura", X, Y, z + 1.3, .44, .95, .2, 6), g.gumpal("sakuram", X, Y, z + 1.55, .26, 1, .2, 5)
    g.selesai()


def pintu_stasiun():
    """pintu Keisei Ueno di kaki taman, gerbang Ameyoko, halte, dan papan Stasiun Ueno"""
    g = G(38, -376, 0, 1, "occ", (6.2, 2.4))
    g.kotak("batumuda", 0, 2.6, 0, 15, 6.4, .4), g.kotak("dindingputih", 0, 3.6, .4, 13.6, 4, 5)
    g.kotak("karet", 0, 1.5, .4, 8.4, .25, 3.6)
    for a in (-4.3, -1.45, 1.45, 4.3):
        g.kotak("logam", a, 1.2, .4, .28, .3, 3.8)
    for i in range(5):
        g.kotak("batu", 0, 1.3 - i * .35, .4, 8, .3, .1)
    g.kotak("biru", 0, 1, 4.2, 14.4, 1, 2.1), g.tulis("京成上野駅", 0, .42, 5.25, 1.55, "putih")
    g.kotak("dakterang", 0, 3, 6.3, 15, 6.4, .45)
    g.selesai()
    g = G(101, -349, 0, 1, "occ", (5, 1.4))
    for a in (-5.6, 5.6):
        g.tiang("merah", a, 0, 0, .4, 6.6)
    g.kotak("merah", 0, 0, 5.4, 12.4, .6, 2.2), g.kotak("nasi", 0, -.35, 5.6, 10.8, .1, 1.8), g.tulis("アメ横", 0, -.5, 6.5, 1.65, "merah")
    g.selesai()
    g = G(146, -303, 0, 1, "occ", (6, 1.6))   # papan JR Ueno di pintu Shinobazu
    for a in (-6, 6):
        g.tiang("logam", a, 0, 0, .34, 7.4)
    g.kotak("putih", 0, 0, 5.6, 14, .6, 3), g.kotak("hijautoko", 0, -.34, 5.6, 14, .12, .7), g.tulis("JR 上野駅", 0, -.45, 7.45, 1.7, "hitam")
    g.selesai()
    g = G(60, -334, 0, 1, "occ", (3, 1))   # halte bus 京成上野駅
    for a in (-4, 4):
        g.tiang("logam", a, 1.2, 0, .18, 4.6)
    g.kotak("kaca", 0, 1.3, .8, 7.8, .12, 3.2), g.kotak("hijautoko", 0, .6, 4.6, 9, 2.6, .35)
    g.kotak("putih", 0, -.7, 4.2, 9, .2, 1.3), g.tulis("バスのりば", 0, -.84, 4.85, 1.05, "hijautoko")
    g.kotak("kayumuda", 0, .5, 1, 6, 1.1, .25)
    for a in (-2.6, 2.6):
        g.kotak("logam", a, .5, 0, .28, .9, 1)
    g.selesai()
    kota.mesin_minum(*P((-10, -372)), "tomat")


# ---------------------------------------------------------------- rel dan gedung
def rel(data):
    """jalan rel layang JR di sisi timur, dengan kereta Yamanote dan Keihin-Tohoku"""
    jalur = [o for o in data if o["t"].get("railway") == "rail" and o["t"].get("tunnel") != "yes" and len(o.get("garis", [])) > 1 and tampak(o["garis"])]
    g = G(150, -300, 0, 1, "solid")
    X0, Y0 = W((150, -300))

    def potong(a, c, n):
        for i in range(n):
            yield [(a[k] + (c[k] - a[k]) * j / n) for j in (i, i + 1) for k in (0, 1)]

    def batang(m, x1, y1, x2, y2, z, lebar, h, geser=0):
        (ax, ay), (cx, cy) = W((x1, y1)), W((x2, y2))
        L, rot = math.hypot(cx - ax, cy - ay), math.atan2(cy - ay, cx - ax)
        nx, ny = -math.sin(rot) * geser, math.cos(rot) * geser
        g.kotak(m, (ax + cx) / 2 - X0 + nx, (ay + cy) / 2 - Y0 + ny, z, L + .08, lebar, h, rot=rot)

    for o in jalur:
        for a, c in zip(o["garis"], o["garis"][1:]):
            if not tampak([a, c]):
                continue
            for x1, y1, x2, y2 in potong(a, c, max(1, int(math.dist(a, c) / 30))):
                batang("dakabu", x1, y1, x2, y2, 0, 1.5, 1)
                batang("gelapkayu", x1, y1, x2, y2, 1, .95, .1)
                for s in (-.3, .3):
                    batang("logam", x1, y1, x2, y2, 1.1, .12, .14, s)
    g.selesai()
    for nama, warna, awal, n in (("山手線", "#9acd32", (116, -372), 4), ("京浜東北線", "#2f9fd8", (182, -232), 4), ("JR東北本線", "#ee8a36", (190, -290), 3)):
        calon = [o["garis"] for o in jalur if (o["t"].get("name") or "").startswith(nama)]
        if not calon:
            continue
        q = min(calon, key=lambda q: jarak(awal, q))
        titik = [np.array(q[0], float)]
        for a, c in zip(q, q[1:]):
            m = max(1, int(math.dist(a, c)))
            titik += [np.add(a, np.subtract(c, a) * j / m) for j in range(1, m + 1)]
        i = int(np.argmin([math.dist(p, awal) for p in titik]))
        car = rakit.kain(warna)
        for k in range(n):
            a, c = titik[min(len(titik) - 1, i + k * 21)], titik[min(len(titik) - 1, i + k * 21 + 19)]
            if math.dist(a, c) < 12:
                continue
            (ax, ay), (cx, cy) = W(a), W(c)
            L, yaw = math.hypot(cx - ax, cy - ay), math.degrees(math.atan2(cy - ay, cx - ax))
            h = G(*np.add(a, c) / 2, yaw, 1, "solid")
            h.kotak("logam", 0, 0, 1.3, L, 2.1, 2.6), h.kotak(car, 0, 0, 1.9, L + .06, 2.18, .6), h.kotak("kaca", 0, 0, 2.75, L - .8, 2.2, .8)
            h.kotak("dakterang", 0, 0, 3.9, L - .5, 1.8, .3), h.kotak(car, 0, 0, 4.2, L * .5, 1, .22)
            h.selesai()


DILEWATI = ("不忍池弁天堂", "大黒天堂", "清水観音堂", "ボート場")


def gedung(data):
    """gedung kota di tepi taman dari tapak aslinya (disederhanakan)"""
    ids, sudah = None, []
    warna = ("dindingputih", "krempucat", "dindingabu", "cokelatmuda", "salem", "bata", "krem", "dindingputih")
    for o in data:
        t, q = o["t"], o.get("garis", [])
        if "building" not in t or len(q) < 4 or o.get("peran") == "inner" or not tampak(q, 0) or t.get("name") in DILEWATI:
            continue
        c = tengah(q)
        if any(math.dist(c, (x, y)) < r for x, y, r in IKON) or math.dist(c, (-213, -250)) < 75 or math.dist(c, (-270, -255)) < 24:
            continue
        luas = abs(sum(q[i - 1][0] * q[i][1] - q[i][0] * q[i - 1][1] for i in range(len(q)))) / 2
        if luas < 45 or any(math.dist(c, p) < 3 for p in sudah):   # relasi dan way ganda: cukup satu
            continue
        sudah.append(c)
        lantai = float(t.get("building:levels", 0) or (2 if luas < 200 else 4))
        H = min(7.5, 1.4 + .48 * lantai)
        if c[0] > 40 and c[1] > -325:   # deretan stasiun: rendah supaya rel dan jalan terlihat
            H = min(H, 3.6)
        H += rng.random() * .12   # atap tapak yang bertumpuk tidak boleh sebidang (jadi hitam)
        V = np.array([W(p) for p in q[:-1]])
        if sum(V[i - 1][0] * V[i][1] - V[i][0] * V[i - 1][1] for i in range(len(V))) < 0:
            V = V[::-1]
        X, Y = W(c)
        g = rakit.G(*rakit.persen((X, Y, 0)))
        if ids:
            rakit.GRUP.pop()
            g.id = ids
        ids = g.id
        V = V - (X, Y)
        m, n = warna[int(rng.integers(len(warna)))], len(V)
        g.mesh(m, [(*p, 0) for p in V] + [(*p, H) for p in V], [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)])
        g.mesh(("dakabu", "dakterang", "abu", "dakhijau")[int(rng.integers(4))], [(*p, H + .02) for p in V], [tuple(range(n))])
        for i in range(n):
            a, e = V[i], V[(i + 1) % n]
            v = e - a
            L = np.linalg.norm(v)
            if L < .2:
                continue
            rot = math.atan2(v[1], v[0])
            g.kotak("putih", *((a + e) / 2), H - .05, L + .15, .28, .4, rot=rot)
            if math.cos(rot) > .3 and L > 1.2:   # dinding menghadap selatan: jendela pita
                keluar = np.array([v[1], -v[0]]) / L * .07
                for z in np.arange(.5, H - .7, 1.05):
                    g.kotak("terang" if rng.random() < .12 else "kaca", *((a + e) / 2 + keluar), z, L * .86, .1, .55, rot=rot)
        if luas > 350:
            for i in rng.choice(n, 2, replace=False):   # dua kotak di titik sama akan sebidang (hitam)
                p = V[i] * .45
                g.kotak("putih", *p, H, 1.2, .9, .7)
        g.selesai()
    for x, y, teks, papan, z in ((86, -440, "UENO MODE", "magenta", 6.6), (91, -396, "カメラ館", "tomat", 6.8), (114, -185, "上野の森美術館", "hijautoko", 4.4)):
        g = G(x, y - (0 if z < 5 else 4), 0, 1, "hias")
        w = sum(.56 if ord(c_) < 256 else 1.02 for c_ in teks) * 1.25 + 1
        g.kotak(papan, 0, 0, z, w, .35, 2), g.tulis(teks, 0, -.25, z + 1, 1.25, "putih")
        for a in (-w / 2 + .5, w / 2 - .5):
            g.tiang("logam", a, .1, 0, .14, z)
        g.selesai()


# ---------------------------------------------------------------- pohon dan perabot
def pepohonan(data):
    jejak = [o["garis"] for o in pilih(data, lambda q: q.get("highway") and q.get("tunnel") != "yes")]
    rumah = [o["garis"] for o in pilih(data, lambda q: "building" in q) if len(o["garis"]) > 3]
    air = [o for o in pilih(data, lambda q: q.get("natural") in ("water", "wetland") or "water" in q) if len(o["garis"]) > 3]
    ada = []

    def basah(p):
        return any(o.get("peran") != "inner" and di_dalam(p, o["garis"]) for o in air) and not any(o.get("peran") == "inner" and di_dalam(p, o["garis"]) for o in air)

    def tanam(p, m, s, rapat=13, jalur=4.5, paksa=False):
        x, y = p
        if not (K[0] + 6 < x < K[1] - 6 and K[2] + 8 < y < K[3] - 3):
            return
        if any(math.dist(p, (a, c)) < r for a, c, r in IKON) or any(math.dist(p, q) < rapat for q in ada) or basah(p):
            return
        if any(di_dalam(p, q) for q in rumah) or (not paksa and any(jarak(p, q) < jalur for q in jejak)) or (x > 112 and y < -200) or (x > 135):
            return
        ada.append(p)
        if m == "matsu":
            b.matsu(*P(p), s)
        else:
            b.pohon(*P(p), kota.pohon_musim(m), s)

    # dua deret sakura di sepanjang jalan utama
    for a, c in zip(SAKURA, SAKURA[1:]):
        v = np.subtract(c, a)
        L = np.linalg.norm(v)
        n = np.array([-v[1], v[0]]) / L
        for d in np.arange(0, L, 19):
            for sisi in (-14, 14):
                tanam(tuple(np.add(a, v * d / L + n * sisi)), "sakura", .72 + rng.random() * .1, 16, paksa=True)
    # sakura dan dedalu di tepi kolam (tanggul dan tepi timur)
    for garis, langkah in (([(-92, -190), (-84, -250), (-70, -300), (-66, -350), (-62, -395), (-60, -440)], 26), ([(-268, -200), (-259, -240), (-262, -300), (-285, -350), (-320, -400), (-345, -430)], 30),
                           ([(-390, -141), (-350, -156), (-300, -178), (-266, -195)], 28)):
        for i, (a, c) in enumerate(zip(garis, garis[1:])):
            L = math.dist(a, c)
            for d in np.arange(0, L, langkah):
                tanam(tuple(np.add(a, np.subtract(c, a) * d / L)), ("sakura", "daun", "sakura")[(i + int(d)) % 3], .7, 12, paksa=True)
    # hutan taman (poligon wood) lalu pohon tunggal dari data
    for o in pilih(data, lambda q: q.get("natural") == "wood"):
        q = o["garis"]
        xs, ys = [p[0] for p in q], [p[1] for p in q]
        for x in np.arange(min(xs) + 4, max(xs), 17):
            for y in np.arange(min(ys) + 4, max(ys), 17):
                p = (x + rng.uniform(-4, 4), y + rng.uniform(-4, 4))
                if di_dalam(p, q) and len(ada) < 135:
                    tanam(p, ("sakura", "daun", "daun", "momiji", "ginkgo", "sakura")[int(rng.integers(6))], .58 + rng.random() * .16, 14, 3)
    for o in data:
        if o["t"].get("natural") == "tree" and "titik" in o and len(ada) < 150:
            tanam(tuple(o["titik"]), ("sakura", "daun", "sakura", "momiji")[int(rng.integers(4))], .6, 13, 3)
    for p in ((100, -110), (78, -108), (95, -150), (70, -165), (62, -215), (-18, -130), (-32, -262), (-40, -300), (46, -222), (-45, -130), (58, -128), (-48, -340), (50, -105), (-140, -108), (-108, -175), (-390, -138), (-312, -148), (-40, -160), (44, -318)):
        tanam(p, ("daun", "sakura", "matsu", "ginkgo")[int(rng.integers(4))], .7, 11)
    for p in ((-250, -115), (-208, -168), (-165, -168), (-224, -120)):   # pohon di gosong burung
        x, y = P(p)
        b.semak(x, y, 1.3)


def perabot():
    for x, y in ((48, -285), (76, -300), (17, -236), (44, -200), (-22, -262), (-95, -250), (6, -350), (48, -340)):
        b.bangku(*P((x, y)), 0)
    lampu = ((18, -140), (41, -190), (19, -260), (44, -320), (12, -360), (-70, -228), (-130, -228), (-175, -240), (-262, -205), (-258, -330), (-78, -330), (82, -296))
    for x, y in lampu:
        g = G(x, y, 0, 1, "occ", (.4, .3))
        g.tiang("besi", 0, 0, 0, .24, .4), g.tiang("besi", 0, 0, .4, .12, 4.6), g.gumpal("terang", 0, 0, 5.4, .55, 1, 0, 8), g.tiang("besi", 0, 0, 5.85, .62, .2, .1)
        g.selesai()
    for x, y, z, p in [(x, y - 6, 8, 800) for x, y in lampu] + [(-213, -310, 9, 2200), (0, -225, 8, 1700), (62, -310, 8, 1100), (38, -395, 7, 1100), (101, -365, 7, 900)]:
        X, Y = W((x, y))
        rakit.LAMPU.append((X, Y, z, p, (1, .72, .42)))


def ueno():
    kota.SKALA = 1.0
    kota.bahan_kota()
    data = nyata.muat("ueno")
    tanah(data)
    benten()
    kiyomizu()
    saigo()
    perahu()
    halangan = [o["garis"] for o in data if o["t"].get("highway") and o.get("garis") and tampak(o["garis"])]
    halangan += [[(-240, -282), (-186, -282)], [(-233, -262), (-196, -262)]]
    teratai(data, halangan)
    pintu_stasiun()
    rel(data)
    gedung(data)
    pepohonan(data)
    perabot()
