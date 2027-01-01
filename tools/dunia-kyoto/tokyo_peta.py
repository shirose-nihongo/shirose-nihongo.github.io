"""Peta Tokyo nyambung untuk layar pilih tujuan: satu daratan bersalju dengan teluk, sungai, lingkar Yamanote, dan landmark dari model peta Dunia yang sama.
MUSIM=dingin MALAM=0|1 python tokyo_peta.py <keluar> [sampel] [skala]
python tokyo_peta.py <keluar> jadi      -> assets/dunia/peta-tokyo/{siang,malam}.webp + titik.json (letak pin dalam persen)"""
import json
import math
import os
import sys

D = os.path.dirname(os.path.abspath(__file__))

# id peta -> (x, y) persen di gambar; disusun mengikuti letak di peta rute (utara di atas)
SALJU = True   # False (ekspor 3D): tanpa salju permanen di atap & pohon; saljunya ditambah shader di musim dingin
TITIK = {
    "ikebukuro": (27, 18), "sudou": (40, 13), "sekolah": (34, 27), "kerajaan": (47, 22), "nezu": (51, 31), "ueno": (61, 24), "asakusa": (75, 25),
    "yushima": (48.5, 38.5), "ameyoko": (61, 35), "skytree": (80, 41), "ochanomizu": (41, 45), "akihabara": (57, 45), "otemachi": (52.5, 53),
    "shinjuku": (21, 41), "harajuku": (22, 52), "shibuya": (23, 65), "tokyotower": (41, 67), "tsukiji": (55, 62), "taman1": (87, 63),
    "odaiba": (62, 77), "pelabuhan": (83, 86), "haneda": (50, 89),
}


def jadi(folder):
    from PIL import Image
    ke = os.path.join(D, "..", "..", "assets/dunia/peta-tokyo")
    os.makedirs(ke, exist_ok=True)
    for musim, waktu in (("dingin", "siang"), ("dingin-malam", "malam")):
        Image.open(os.path.join(folder, f"tokyo-{musim}-warna.png")).convert("RGB").save(os.path.join(ke, waktu + ".webp"), quality=84, method=6)
    with open(os.path.join(ke, "titik.json"), "w") as f:
        json.dump(TITIK, f, separators=(",", ":"))


if len(sys.argv) > 2 and sys.argv[2] == "jadi":
    jadi(os.path.abspath(sys.argv[1]))
    sys.exit()

import bpy
import numpy as np
from mathutils import Matrix, Vector

import asakusa
import benda as b
import haneda
import harajuku
import odaiba
import rakit
import sendagi as kota
import shibuya
import skytree
import taman
import tokyotower
from rakit import G, Tanah, bahan, dunia, rng


def kecil(x, y, k, buat):
    """bangun model ukuran penuh di (x, y) lalu perkecil k kali dengan titik tanah itu sebagai pusat"""
    lama = set(bpy.data.objects)
    buat()
    X, Y = dunia(x, y)
    p = Vector((X, Y, 0))
    T = Matrix.Translation(p) @ Matrix.Scale(k, 4) @ Matrix.Translation(-p)
    bpy.context.view_layer.update()
    for o in set(bpy.data.objects) - lama:
        if o.parent is None:
            o.matrix_world = T @ o.matrix_world


def kota_kecil(daftar_bebas, air):
    """rumah dan gedung kecil pengisi, di luar landmark, jalan, dan air"""
    warna = ("salem", "krem", "dindingputih", "sakura", "kuningtoko", "hijautoko", "dindingabu", "fuji")
    atap = ("genterabu", "genteng", "nputih" if SALJU else "salem")
    grup = {}
    for j in range(2, 35):
        for i in range(2, 66):
            x, y = i * 1.5 + rng.uniform(-.35, .35), j * 2.8 + rng.uniform(-.6, .6)
            if not air(x, y) or any(((x - a) / r) ** 2 + ((y - b_) / (r * 1.5)) ** 2 < 1 for a, b_, r in daftar_bebas):
                continue
            if rng.random() < .28:
                continue
            kunci = (i // 17, j // 12)
            if kunci not in grup:
                grup[kunci] = G(x, y, kelas="solid")
            g = grup[kunci]
            X, Y = dunia(x, y)
            px, py, _ = g.M.inverted() @ Vector((X, Y, 0))
            tinggi = rng.uniform(.8, 1.8) if rng.random() < .85 else rng.uniform(2.6, 4.5)
            w, d = rng.uniform(1.2, 1.9), rng.uniform(1.0, 1.6)
            m = warna[int(rng.integers(len(warna)))]
            g.kotak(m, px, py, 0, w, d, tinggi)
            g.kotak(atap[int(rng.integers(3))] if tinggi < 2.6 else "nputih" if SALJU else "dindingabu", px, py, tinggi, w + .2, d + .2, .25)
            g.kotak("nputih" if SALJU else "genterabu", px, py, tinggi + .25, w * .7, d * .7, .12)
            for lt in range(max(1, int(tinggi / .8))):
                g.kotak("terang", px, py - d / 2 - .02, .3 + lt * .8, w * .7, .05, .34)
    for g in grup.values():
        g.selesai()


def tajuk(g, m, x, y, z, r, n=6):
    """bola halus untuk pohon mini (ekspor 3D)"""
    T = [(x + r * math.sin(math.pi * i / n) * math.cos(math.pi * j / n), y + r * math.sin(math.pi * i / n) * math.sin(math.pi * j / n), z + r * .85 * math.cos(math.pi * i / n)) for i in range(n + 1) for j in range(2 * n)]
    g.mesh(m, T, [(i * 2 * n + j, (i + 1) * 2 * n + j, (i + 1) * 2 * n + (j + 1) % (2 * n), i * 2 * n + (j + 1) % (2 * n)) for i in range(n) for j in range(2 * n)])


def pohon_kecil(daftar):
    g = G(daftar[0][0], daftar[0][1], kelas="solid")
    for x, y in daftar:
        X, Y = dunia(x, y)
        px, py, _ = g.M.inverted() @ Vector((X, Y, 0))
        g.tabung("batang", [(px, py, 0), (px, py, .8)], .18, 5)
        if SALJU:
            g.gumpal("daun" if rng.random() < .65 else "nputih", px, py, 1.45, rng.uniform(.65, 1.0), 1, .1, 6)
        else:   # tajuk bulat halus; jenisnya beragam supaya warnanya ikut musim
            u, j = rng.random(), rng.uniform(.65, 1.0)
            m = "sakura" if u > .6 else "momiji" if u > .5 else "ginkgo" if u > .42 else "daun"
            tajuk(g, m, px, py, 1.4, j), tajuk(g, m, px + j * .55, py + j * .2, 1.2, j * .62), tajuk(g, m, px - j * .5, py - j * .3, 1.25, j * .6)
    g.selesai()


def tokyo():
    rakit.siap()
    kota.bahan_kota()
    taman.bahan_taman()
    shibuya.bahan_neon()
    m = rakit.MALAM
    for n, c in (("bajaoranye", "#ec4a1c"), ("bajaputih", "#fbf4ea"), ("menarasky", "#e9eef5"), ("intisky", "#93a7c4"), ("jpputih", "#f4f3ee")):
        bahan(n, c, .5, .04, nyala=.35 if m else 0)
    for n, c in (("bajatulis", "#d8431c"), ("kacakota", "#4f86ab"), ("kacagelap", "#2c4358"), ("kacatv", "#3b5874"), ("sayap", "#cdd4da"), ("beton2", "#d6dade"), ("beton3", "#bcc3ca"),
                 ("langit", "#8fc8ee"), ("merahtua", "#8a2417"), ("perunggu", "#6f6a4c"), ("hinoki", "#a88462"), ("hijaulumut", "#5e9a85"), ("atapdo", "#5e9a85"),
                 ("tembaga", "#6fae96"), ("tembagatua", "#4f8c78"), ("bola", "#c9ccd3"), ("batangpalem", "#8a6a45"), ("daunpalem", "#4d8f3a"), ("api", "#ffc54a")):
        bahan(n, c, .6, .05)
    bahan("kertasmerah", "#e2301c", .75, 0, nyala=.4 if m else .12), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    bahan("kacamalam", "#ffd596", .5, 0, nyala=.3), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6 if m else .3), bahan("lampulandas", "#fff0b8", .6, 0, nyala=2.2)

    t = Tanah("rumput")
    daratan = [(2, 4), (98, 4), (98, 56), (93, 58), (93, 72), (79, 71), (70, 66), (66, 70), (60, 68), (54, 74), (45, 76), (38, 80), (2, 80)]
    pulau_ = ([(55, 72), (70, 71), (72, 82), (56, 83)], [(40, 83), (61, 83), (63, 96), (39, 96)], [(76, 79), (95, 77), (96, 95), (78, 95)], [(79, 54), (97, 53), (98, 74), (80, 73)])
    t.poli("air", [(-5, -5), (105, -5), (105, 105), (-5, 105)])
    t.poli("air", daratan, 0)   # lubangi laut: di bawahnya tanah dasar
    for p in pulau_:
        t.poli("air", p, 0)
    t.poli("beton", [(3, 8), (80, 8), (66, 40), (64, 60), (50, 72), (20, 78), (3, 76)])   # pusat kota
    t.poli("trotoar", [(16, 34), (30, 34), (34, 70), (18, 72)])
    for p in pulau_:
        t.poli("beton", p)
    sungai = [(88, -3), (84, 14), (69, 27), (70, 38), (67, 50), (61, 58), (60, 70)]
    t.jalan("air", sungai, 3.4)
    for jalan in ([(2, 18), (27, 23), (47, 27), (61, 30), (75, 31), (98, 24)], [(2, 45), (21, 47), (41, 52), (52, 59), (67, 52), (80, 49), (98, 46)],
                  [(23, 70), (32, 62), (41, 58), (52, 46), (57, 38), (61, 30), (58, 4)], [(34, 33), (41, 52), (41, 74)]):
        t.jalan("aspal", jalan, 1.1)
    lingkar = [(27, 24), (44, 27), (58, 30), (59, 41), (55, 53), (52, 66), (40, 73), (28, 70), (25, 58), (25, 46), (26, 33), (27, 24)]
    t.jalan("kerikil", lingkar, 1.4)
    t.jalan("kerikil", [(61, 72), (60, 68), (52, 66)], 1.0)
    for x, y, rx, ry in ((61, 26, 7, 8), (27, 56, 4.5, 6), (41, 68, 5, 6), (40, 14, 5, 5)):
        t.elips("rumput", x, y, rx, ry)
    t.bangun(5000)

    # kereta Yamanote hijau di lingkar
    for x, y, arah in ((33, 25.3, 8), (59, 40, 88), (31, 71, -12)):
        g = G(x, y, -arah, 1, "solid")
        for i in range(4):
            g.kotak("nputih", i * 2.5 - 4, 0, .2, 2.3, 1.1, 1.2)
            g.kotak("keretahijau", i * 2.5 - 4, 0, .7, 2.34, 1.14, .3)
        g.selesai()

    # rel Yamanote: bantalan gelap dan dua rel terang di sepanjang lingkar
    g = G(40, 50, kelas="hias")
    for (a, b0), (c, d) in zip(lingkar, lingkar[1:]):
        P = [g.M.inverted() @ Vector((*dunia(*p), 0)) for p in ((a, b0), (c, d))]
        arah = (P[1] - P[0]).normalized()
        sisi = Vector((-arah.y, arah.x, 0)) * .55
        for u in np.arange(0, (P[1] - P[0]).length, 1.1):
            q = P[0] + arah * u
            g.tabung("kayutua", [tuple(q - sisi * 1.4 + Vector((0, 0, .12))), tuple(q + sisi * 1.4 + Vector((0, 0, .12)))], .16, 4)
        for k in (-1, 1):
            g.tabung("besi", [tuple(P[0] + sisi * k + Vector((0, 0, .3))), tuple(P[1] + sisi * k + Vector((0, 0, .3)))], .14, 4)
    g.selesai()
    # bianglala Odaiba
    g = G(57.5, 79, kelas="solid")
    R, H = 5.2, 6.2
    lingkaran = [(math.cos(i * math.pi / 16) * R, 0, H + math.sin(i * math.pi / 16) * R) for i in range(33)]
    g.tabung("nputih", lingkaran, .18, 6)
    for i in range(16):
        x, _, z = lingkaran[i * 2]
        g.tabung("nputih", [(0, 0, H), (x, 0, z)], .07, 4)
        g.kotak(("magenta", "lbiru", "kuningtoko", "hijautoko")[i % 4], x, -.35, z - .55, .9, .7, .9)
    for k in (-1, 1):
        g.tabung("dindingabu", [(k * 3, 0, 0), (0, 0, H)], .28, 6)
    g.selesai()
    # pelabuhan SSW: gudang, peti kemas, derek
    g = G(85, 87, kelas="solid")
    for i, x in enumerate((-9, -2.5, 4)):
        g.kotak(("biru", "salem", "hijautoko")[i], x, 2, 0, 5.4, 4, 2.6)
        g.kotak("nputih", x, 2, 2.6, 5.8, 4.4, .4)
    for i in range(14):
        g.kotak(("nmerah", "biru", "kuningtoko", "keretahijau")[i % 4], -10 + (i % 7) * 2.6, -3 - (i // 7) * 1.6, 0, 2.3, 1.3, 1.2)
    for x in (9,):
        g.tabung("kuningtoko", [(x, -2, 0), (x, -2, 9)], .35, 6), g.tabung("kuningtoko", [(x - 6, -2, 9), (x + 2, -2, 9)], .28, 6)
        g.tabung("besi", [(x - 5, -2, 9), (x - 5, -2, 4)], .07, 4), g.kotak("nmerah", x - 5, -2, 3, 2, 1.2, 1)
    g.selesai()

    # ---------------- landmark (model sama dengan peta Dunia)
    kecil(41, 68, .34, lambda: tokyotower.menara_tokyo(41, 68))
    kecil(80, 42, .30, lambda: skytree.menara(80, 42))
    kecil(75, 27, .34, lambda: asakusa.kaminarimon(75, 27, 1.15))
    kecil(27, 56, .42, lambda: (harajuku.torii_kayu(25.5, 57, 1.2), harajuku.stasiun_lama(29, 56)))
    kecil(62, 78, .38, lambda: odaiba.liberty(62, 78))
    kecil(68, 79, .38, lambda: odaiba.gedung_tv(68, 79))
    kecil(50, 91, .36, lambda: haneda.terminal(50, 90, 60, 12, 9))
    kecil(43, 93, .42, lambda: haneda.jet(43, 93, 8, 1.0, "biru"))
    kecil(58, 94, .42, lambda: haneda.jet(58, 94, 172, 1.0, "tomat"))
    kecil(36, 92, .42, lambda: haneda.menara_kontrol(36, 92))
    kecil(88, 65, .34, lambda: taman.istana(88, 66))
    kecil(84, 71, .5, lambda: taman.korsel(83.5, 71))
    # Shibuya, Shinjuku, Ikebukuro, Akihabara, Otemachi: gedung neon
    for x, y, lantai, w, dinding, teks, latar in ((22, 64, 7, 9, "dindingputih", "渋谷 109", "magenta"), (27, 66, 5, 8, "biru", "QFRONT", "lbiru"),
                                                (18, 40, 11, 8, "dindingabu", "新宿", "nmerah"), (23, 42, 13, 7, "krem", "都庁", "ungutua"), (19, 44, 6, 9, "salem", "歌舞伎町", "magenta"),
                                                (26, 18, 8, 10, "kuningtoko", "池袋", "nmerah"), (57, 45, 6, 8, "nputih", "アキバ", "nungu"), (61, 46, 7, 7, "fuji", "ゲーム", "noranye"),
                                                (50, 54, 9, 8, "dindingputih", "大手町", "birutua"), (54, 55, 7, 8, "dindingabu", "東京駅", "nmerah")):
        kecil(x, y, .34, lambda: shibuya.gedung_kota(x, y, w * 1.5, 10, lantai, dinding, "kaca" if lantai > 7 else "kotak", (teks, latar, "nputih")))
    # rumah pemain, sekolah, Nezu, Yushima, pasar
    for x, y, teks, latar, dinding, n in ((47, 23, "シロセ荘", "hijautoko", "krem", 3), (34, 28, "シロセ学院", "birutua", "salem", 4), (38, 28.5, "教室", "birutua", "salem", 3),
                                        (61, 36, "アメ横", "nmerah", "kuningtoko", 2), (55, 63, "築地市場", "birutua", "nputih", 2), (41, 46, "楽器", "noranye", "fuji", 4)):
        kecil(x, y, .4, lambda: shibuya.gedung_kota(x, y, 16, 10, n, dinding, "kotak", (teks, latar, "nputih")))
    for x, y, s in ((51, 32, .36), (48.5, 39.5, .32), (62, 23, .3), (40, 14, .3)):
        kecil(x, y, s, lambda: harajuku.torii_kayu(x, y, 1.2))
    for x, y, kapal in ((70, 90, 1), (74, 96, 1), (97, 90, 0)):
        kecil(x, y, .45, lambda: odaiba.yakatabune(x, y, 1.3, 20 if kapal else -30))
    kecil(62, 57, .4, lambda: odaiba.kapal_bus(62, 57, 1.2))

    # pohon Natal & manusia salju
    for x, y, s in ((45, 66, .5), (30, 63, .42), (64, 27, .42), (47, 56, .4), (85, 58, .42), (37, 40, .36)):
        taman.natal(pohon=((x, y, s),), hadiah=((x + 2, y + 1.5),))

    bebas = [(x, y, 4.2) for x, y in TITIK.values()] + [(56, 90, 9), (88, 66, 9), (66, 78, 7), (61, 25, 6), (41, 68, 6), (80, 42, 5), (20, 41, 6), (24, 65, 6)]
    jalur = []
    for p in (lingkar, sungai, [(2, 18), (27, 23), (47, 27), (61, 30), (75, 31), (98, 24)], [(2, 45), (21, 47), (41, 52), (52, 59), (67, 52), (80, 49), (98, 46)],
              [(23, 70), (32, 62), (41, 58), (52, 46), (57, 38), (61, 30), (58, 4)], [(34, 33), (41, 52), (41, 74)]):
        for (a, b_), (c, d) in zip(p, p[1:]):
            jalur += [(a + (c - a) * u, b_ + (d - b_) * u) for u in np.linspace(0, 1, 30)]
    jalur = np.array(jalur)

    def di_dalam(x, y, poli):
        dalam = False
        for (a, b_), (c, d) in zip(poli, poli[1:] + poli[:1]):
            if (b_ > y) != (d > y) and x < a + (y - b_) / (d - b_) * (c - a):
                dalam = not dalam
        return dalam

    def lahan(x, y):
        if not (3 < x < 97 and 6 < y < 97) or ((jalur[:, 0] - x) ** 2 + ((jalur[:, 1] - y) / 1.7) ** 2).min() < 3.2:
            return False
        return di_dalam(x, y - 1.2, daratan) and di_dalam(x, y + 1.2, daratan) or any(di_dalam(x, y, p) for p in pulau_[:1] + pulau_[3:])

    kota_kecil(bebas, lahan)
    titik = []
    while len(titik) < 300:
        x, y = rng.uniform(3, 97), rng.uniform(6, 79)
        if lahan(x, y) and all((x - a) ** 2 + (y - b_) ** 2 > 14 for a, b_ in TITIK.values()):
            titik.append((x, y))
    for k in range(0, len(titik), 75):
        pohon_kecil(titik[k:k + 75])
    assert len(rakit.GRUP) < 255, len(rakit.GRUP)


if __name__ == "__main__":
    keluar = os.path.abspath(sys.argv[1])
    os.makedirs(keluar, exist_ok=True)
    tokyo()
    rakit.render(keluar, "tokyo", int(sys.argv[2]) if len(sys.argv) > 2 else 16, float(sys.argv[3]) if len(sys.argv) > 3 else 1, langit="#ffd9bd", surya=3.4)
