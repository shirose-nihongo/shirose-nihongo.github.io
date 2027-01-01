"""Peta Tokyo Tower & Shiba dari denah asli, area wisata saja: kuil Zojoji, gerbang Sangedatsumon, Tokyo Tower, Toshogu, kofun.

Kamera menghadap BARAT (bawah = timur, kanan = utara): pemandangan asli dari depan Sangedatsumon,
aula utama dengan Tokyo Tower di belakang kanannya. Jarak dipadatkan (ke_peta), ikon sengaja dibesarkan.
Jalan & air dari tokyotower-nyata.json (ringkasan keluaran nyata.py):
(c) OpenStreetMap contributors, Overture Maps Foundation (ODbL)."""
import json
import math
import os

import numpy as np

import benda as b
import rakit
import sendagi as kota
import tokyotower as lama
from rakit import Tanah, bahan, rng

FOLDER = os.path.dirname(os.path.abspath(__file__))
MENARA = (73, 62, .86)   # garis depan kaki menara (x%, y%) dan skalanya


def ke_peta(e, s):
    """meter asli (timur, selatan) -> persen peta"""
    utara, dalam_ = 516 - s, 724 - e   # dari aula utama; ke barat dari Sangedatsumon
    return (float(np.interp(utara, (-420, -300, -245, -116, 0, 70, 123, 250, 420), (-12, 3, 12, 29, 43, 59, 72, 95, 124))),
            float(np.interp(dalam_, (-250, -40, 0, 44, 148, 335, 413, 650), (130, 97, 86, 77, 63, 54, 50, 10))))


def G(x, y, skala=1, kelas="solid", jari=None):
    return rakit.G(x, y, 0, skala, kelas, jari and tuple(j * skala for j in jari))


def lampu(x, y, z, daya, warna=(1, .72, .42)):
    X, Y = rakit.dunia(x, y)[:2]
    rakit.LAMPU.append((X, Y, z, daya, warna))


def jarak_garis(q, garis):
    q, a = np.array(q, float), np.array(garis, float)
    p, v = a[:-1], a[1:] - a[:-1]
    t = np.clip(((q - p) * v).sum(1) / np.maximum((v * v).sum(1), 1e-9), 0, 1)
    return np.linalg.norm(p + v * t[:, None] - q, axis=1).min()


def baca():
    with open(os.path.join(FOLDER, "tokyotower-nyata.json")) as f:
        d = json.load(f)

    def garis(q):   # dipecah dulu supaya ikut melengkung oleh pemadatan jarak
        h = []
        for a, c in zip(q, q[1:]):
            n = max(1, int(math.dist(a, c) // 25))
            h += [ke_peta(*(np.array(a) + (np.array(c) - a) * i / n)) for i in range(n)]
        return h + [ke_peta(*q[-1])]

    return [(j, garis(q)) for j, q in d["jalan"]], [garis(q) for q in d["air"]]


# ------------------------------------------------------------- tanah
def tanah():
    jalan, air = baca()
    t = Tanah("rumput")
    t.polos = True
    besar = {"trunk": 4, "primary": 4, "secondary": 2.8, "tertiary": 2.1}
    for j, q in jalan:
        if j in besar:
            t.jalan("trotoar", q, besar[j] + 1.8)
    for j, q in jalan:
        if j in besar:
            t.jalan("aspal", q, besar[j])
        elif j in ("pedestrian", "footway", "path", "steps"):
            if not (30 < np.mean(q, 0)[0] < 56 and np.mean(q, 0)[1] > 60):   # halaman kuil digambar sendiri
                t.jalan("tanah", q, 1.1)
        else:
            t.jalan("trotoar", q, 1.1)
    for q in air:
        if len(q) > 3 and max(y for _, y in q) < 85 and min(x for x, _ in q) > 3:
            t.poli("air", q)
    # halaman Zojoji: kerikil, jalan batu lurus dari gerbang ke tangga aula
    t.poli("kerikil", [(32, 59), (57, 59), (60, 68), (64, 70), (64, 82), (55, 86), (30, 86), (30, 70)])
    t.poli("ubin", [(39.8, 61), (46.2, 61), (46.6, 90), (39.4, 90)])
    t.poli("ubin", [(31, 70.5), (62, 70.5), (62, 73), (31, 73)])
    # pelataran Tokyo Tower
    t.poli("ubin", [(62, 60), (85, 60), (88, 72), (60, 72)])
    t.jalan("ubin", [(64, 70), (56, 72), (46, 72)], 3)
    # Toshogu & kolam Benten
    t.poli("kerikil", [(5, 62), (20, 62), (21, 82), (4, 82)])
    t.poli("ubin", [(10.6, 64), (13.8, 64), (14.2, 89), (10.2, 89)])
    t.elips("air", 25.5, 55, 5.6, 4.6), t.elips("rumput", 25.5, 55, 2, 1.5), t.elips("air", 25.5, 55, 2, 1.5, 0)
    t.elips("air", 60.5, 56.5, 3.4, 2.6)   # kolam air terjun Momiji-dani
    # Hibiya-dori di depan (dipertegas) + zebra cross ke arah Daimon
    t.poli("trotoar", [(-4, 87.5), (104, 87.5), (104, 91), (-4, 91)])
    t.poli("aspal", [(-4, 90.5), (104, 90.5), (104, 104), (-4, 104)])
    kota.garis_putus(t, [(-2, 97), (102, 97)])
    for i in range(7):
        t.poli("marka", [(39.4 + i * 1.1, 91.5), (40 + i * 1.1, 91.5), (40 + i * 1.1, 104), (39.4 + i * 1.1, 104)])
    t.bangun(3500)
    return jalan


# ------------------------------------------------------------- ikon
def sangedatsumon(x, y):
    """gerbang kayu merah dua tingkat, lima bentang, tiga pintu, serambi berpagar"""
    g = G(x, y, 1.14, "occ", (9, 3))
    w, d = 17, 6
    g.kotak("batumuda", 0, d / 2, 0, w + 2.4, d + 2, .5)
    for a in np.linspace(-w / 2, w / 2, 6):
        for c in (.2, d - .2):
            g.tiang("merah", a, c, .5, .42, 5)
    for a in (-6.8, 6.8):   # bentang ujung berdinding
        g.kotak("merah", a, d / 2, .5, 3.2, d - .8, 4.6), g.kotak("gelapkayu", a, .25, 1.4, 2, .2, 2.6)
        for k in (-.6, 0, .6):
            g.kotak("merah", a + k, .08, 1.4, .18, .14, 2.6)
    g.kotak("gelapkayu", 0, d - .5, .5, 10, .3, 4.4)
    g.kotak("merah", 0, d / 2, 5.1, w + .8, d + .4, .6)
    g.atap("pelana", w + 5.4, d + 3, 1.4, 5.7, y=d / 2, m="genterabu", naik=.9, lekuk=.6, nok=None)
    # tingkat atas
    g.kotak("merah", 0, d / 2, 6.6, w - 2.4, d - 1.6, 6.3), g.kotak("kayutua", 0, d / 2, 7.4, w - .6, d + .2, .35)
    for a in np.linspace(-w / 2 + .7, w / 2 - .7, 15):
        g.tiang("merah", a, -.2, 7.7, .14, 1.2)
    g.kotak("merah", 0, -.2, 8.9, w - .9, .22, .26)
    for a in (-5.6, -3.7, 3.7, 5.6):
        g.kotak("hijautoko", a, .74, 8.6, 1.3, .1, 2.6)
    for a in np.linspace(-w / 2 + 1.2, w / 2 - 1.2, 11):
        g.kotak("nasi", a, .72, 12, .5, .12, .4)
    g.atap("irimoya", w + 5.2, d + 3.4, 3.9, 13, y=d / 2, m="genterabu", naik=1.5, lekuk=.6)
    g.kotak("emas", 0, -.5, 8.5, 6.2, .14, 2.5), g.kotak("hitam", 0, -.6, 8.68, 5.8, .14, 2.14), g.tulis("三解脱門", 0, -.76, 9.75, 1.3, "emas")
    for a in (-11.2, 11.2):   # serambi tangga di kiri-kanan
        g.kotak("merah", a, d / 2, 0, 3.6, 3.6, 3.2), g.atap("irimoya", 5.4, 5.4, 1.6, 3.2, x=a, y=d / 2, m="genterabu", naik=.3)
    g.selesai()


def daiden(x, y):
    """aula utama Zojoji: panggung batu bertangga lebar, dinding putih, atap genteng abu raksasa bersusun"""
    g = G(x, y, 1.02, "solid")
    w, d = 24, 11
    g.kotak("batumuda", 0, d / 2, 0, w + 4, d + 3, 2.4), g.kotak("putih", 0, -1.55, 2.4, w + 4, .2, .7)
    for i in range(7):
        g.kotak("batu", 0, -1.9 - i * .55, 0, 10.6 - .0 * i, .6, 2.4 - i * .34)
    for a in (-5.6, 0, 5.6):
        g.tabung("emas", [(a, -5.4, 1), (a, -1.8, 3.4)], .14, 6)
    g.kotak("putih", 0, d / 2, 2.4, w, d, 4.6)
    for a in np.linspace(-w / 2, w / 2, 10):
        g.tiang("kayutua", a, -.15, 2.4, .32, 4.6)
    for a in np.linspace(-w / 2 + w / 18, w / 2 - w / 18, 9):
        g.kotak("shoji" if abs(a) > 5 else "emas", a, -.04, 2.7, 1.9, .1, 3.2)
        g.kotak("gelapkayu", a, -.12, 2.7, .14, .1, 3.2)
    g.atap("pelana", w + 7, d + 4, 1.9, 7, y=d / 2, m="genterabu", naik=.9, lekuk=.6, nok=None)
    g.kotak("putih", 0, d / 2, 7.8, w - 3, d - 2, 1.8)
    g.atap("irimoya", w + 5, d + 5, 7.4, 9.5, y=d / 2, m="genterabu", naik=1.8, lekuk=.65, tebal=.8)
    for a in (-6.6, 6.6):
        g.gumpal("emas", a, d / 2, 18.4, .7, 1.3, 0, 7)
    g.kotak("emas", 0, -2.5, 5.5, 6, .14, 2.1), g.kotak("hitam", 0, -2.6, 5.66, 5.6, .14, 1.78), g.tulis("増上寺", 0, -2.76, 6.55, 1.5, "emas")
    g.selesai()


def ankokuden(x, y):
    b.balai(x, y, 13, 8, atap="genteng", H=5, tiang="kayutua", dinding="putih", papan="安国殿", s=.82, karahafu=False)


def jizo(x, y):
    """barisan patung jizo bertopi merah dengan kincir angin warna-warni"""
    g = G(x, y, 1.3, "occ", (4.6, 2))
    for baris, n in ((0, 7), (1, 6)):
        for i in range(n):
            a, c = -4.2 + i * 1.4 + baris * .7, baris * 1.8
            g.kotak("batumuda", a, c, 0, 1.1, 1.1, .5 + baris * .5)
            z = .5 + baris * .5
            g.tiang("batu", a, c, z, .42, 1, .26, 8), g.gumpal("batu", a, c, z + 1.35, .36, 1, 0, 7)
            g.gumpal("merah", a, c, z + 1.62, .33, .6, 0, 7), g.kotak("merah", a, c - .36, z + .6, .52, .08, .42)
            g.tiang("logam", a + .55, c - .3, z, .04, 1.9)
            m = ("tomat", "kuningcat", "biru", "hijautoko", "magenta")[(i + baris * 2) % 5]
            g.kotak(m, a + .55, c - .34, z + 1.72, .75, .06, .16), g.kotak(m, a + .55, c - .34, z + 1.43, .16, .06, .75)
    g.selesai()


def lonceng(x, y):
    """paviliun lonceng: empat tiang merah, genta perunggu"""
    g = G(x, y, 1.1, "occ", (3, 2))
    g.kotak("batu", 0, 1.5, 0, 5.4, 4.6, 1.1)
    for a in (-2, 2):
        for c in (0, 3):
            g.tiang("merah", a, c, 1.1, .3, 4.5)
    g.tiang("besi", 0, 1.5, 2, 1.25, 2, .85, 12), g.gumpal("besi", 0, 1.5, 4, .85, .8, 0, 10)
    g.tabung("kayumuda", [(-2.6, 1.5, 2.8), (-1.3, 1.5, 2.8)], .22, 8)
    g.atap("irimoya", 7.4, 6.6, 2.4, 5.6, y=1.5, m="genterabu", naik=.6)
    g.selesai()


def kyozo(x, y):
    g = G(x, y, 1, "solid")
    g.kotak("batumuda", 0, 2.5, 0, 6.4, 5.8, .8), g.kotak("putih", 0, 2.5, .8, 5.2, 4.6, 3.2), g.kotak("gelapkayu", 0, .18, .8, 1.6, .1, 2.4)
    g.atap("limas", 7.8, 7, 2.6, 4, y=2.5, m="genterabu", naik=.5)
    g.selesai()


def somon(x, y):
    """gerbang merah makam Tokugawa Hidetada (Taitokuin)"""
    b.gerbang(x, y, 10, 7, merah=True, atap="genteng", s=.85, d=5, H=4.2, papan="惣門")


def toshogu(x, y):
    """Shiba Toshogu: aula merah beratap tembaga, torii batu, dan ginkgo raksasa"""
    g = G(x, y, 1, "solid")
    g.kotak("batumuda", 0, 3.5, 0, 12, 8, 1.2), g.kotak("merah", 0, 3.8, 1.2, 9, 5.6, 3.6)
    for a in np.linspace(-4.5, 4.5, 4):
        g.tiang("merah", a, .4, 1.2, .25, 3.6)
    g.kotak("emas", 0, .9, 1.4, 2.4, .1, 2.8), g.kotak("putih", -3, .95, 2, 1.8, .1, 2), g.kotak("putih", 3, .95, 2, 1.8, .1, 2)
    g.atap("irimoya", 13, 9.6, 3.8, 4.8, y=3.5, m="dakhijau", naik=1, nok="emas")
    g.atap("pelana", 5.6, 5, 1.4, 4.2, y=-.8, m="dakhijau", putar=True, naik=.2, nok="emas")
    g.kotak("emas", 0, -3.35, 4.6, 3.8, .12, 1.25), g.tulis("芝東照宮", 0, -3.5, 5.2, .82, "hitam")
    for a in (-2.2, 2.2):
        g.tiang("emas", a, -2.6, 0, .22, 4.4)
    g.selesai()
    b.torii(12.3, 84, .8)
    for yy in (74, 79.5):
        b.lentera(9, yy, .8), b.lentera(15.6, yy, .8)
    b.pohon(18.8, 70, "daun" if rakit.MUSIM in ("", "semi") else kota.pohon_musim("ginkgo"), 1.35)


def kofun(x, y):
    """Shiba Maruyama: bukit makam kuno berumput dengan tangga batu dan tugu"""
    g = G(x, y, 1, "solid")
    for r, z, h in ((9, 0, 1.6), (7, 1.4, 1.5), (4.8, 2.7, 1.4), (2.8, 3.9, 1.1)):
        g.tiang("daun" if r != 7 else "daunm", 0, 4, z, r, h, r * .82, 18)
    for i in range(9):
        g.kotak("batumuda", 0, -5.2 + i * .82, .1 + i * .52, 2.2, .9, .3)
    g.kotak("batu", 0, 4, 5, 1.6, .7, 2.8), g.kotak("batumuda", 0, 4, 5, 2.4, 1.4, .4), g.tulis("古墳", 0, 3.6, 6.5, .75, "hitam")
    g.selesai()


def benten(x, y):
    """Hoshu-in: aula kecil Benten merah di tepi kolam, jembatan merah"""
    g = G(x, y, .9, "solid")
    g.kotak("batumuda", 0, 2, 0, 7, 5, .6), g.kotak("merah", 0, 2.2, .6, 5, 3.6, 2.8), g.kotak("shoji", 0, .36, .8, 1.8, .1, 2.2)
    g.atap("irimoya", 8, 6.4, 2.6, 3.4, y=2, m="genterabu", naik=.8)
    g.kotak("kayutua", 0, -.6, 3, 2.8, .12, .9), g.tulis("弁天", 0, -.72, 3.45, .65, "emas")
    g.selesai()
    b.jembatan(25.5, 61.5, 4.6, 9, 1.4)


def air_terjun(x, y):
    """air terjun Momiji-dani di antara batu dan pohon momiji"""
    g = G(x, y, 1, "occ", (3, 2))
    for a, c, z, r in ((-2.8, 1, .6, 2), (2.8, 1, .6, 2), (0, 2.6, 1.6, 2.6), (-2, 2.4, 3, 1.5), (2.2, 2.4, 3.2, 1.4), (0, 3, 4.4, 1.6)):
        g.gumpal("batugelap", a, c, z, r, .9, .22, 9)
    g.tabung("salju", [(0, 2.2, 5.4), (0, .6, 4.4), (0, .2, 2), (0, -.1, .2)], [.45, .6, .75, 1.1], 8)
    for i in range(5):
        g.gumpal("salju", -1.2 + i * .6, -.4, .1, .5, .5, .2, 6)
    g.selesai()


def papan(x, y, teks, uk=1.3, warna="hijautoko"):
    g = G(x, y, 1, "occ", (.4, .4))
    w = len(teks) * uk + 1
    for a in (-w / 2 + .4, w / 2 - .4):
        g.tiang("kayutua", a, 0, 0, .18, 2)
    g.kotak(warna, 0, 0, 2, w, .3, uk + .7), g.tulis(teks, 0, -.2, 2 + uk / 2 + .35, uk, "nasi")
    g.selesai()


def menara():
    x, y, s = MENARA
    asal, lama.BESAR = lama.BESAR, s
    lama.menara_tokyo(x, y)
    lama.BESAR = asal


def bahan_menara():
    m = rakit.MALAM
    bahan("bajaoranye", "#ff6a2a" if m else "#ec4a1c", .5, .05, nyala=.3 if m else 0), bahan("bajaputih", "#ffd9b0" if m else "#fbf4ea", .5, .03, nyala=.3 if m else 0)
    bahan("bajatulis", "#d8431c", .6, 0), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04)


def hutan(jalan, hindar, n=150):
    """pepohonan Taman Shiba mengisi semua tanah kosong (rapat di belakang, jarang di halaman)"""
    r = np.random.default_rng(11)
    jenis = ("daun", "sakura", "daun", "matsu", "daun", "daunm", "sakura", "daun")
    ada = []
    for _ in range(60000):
        if len(ada) >= n:
            break
        q = np.array((r.uniform(-1, 101), r.uniform(4, 87)))
        d = q * (1.6, .9)
        if any(abs(q[0] - x) < rx and abs(q[1] - y) < ry for x, y, rx, ry in hindar) or any(np.linalg.norm(d - a) < 5.2 for a in ada):
            continue
        if any(len(w) > 1 and jarak_garis(d, np.array(w) * (1.6, .9)) < (4.5 if j in ("trunk", "primary", "secondary", "tertiary") else 2) for j, w in jalan):
            continue
        ada.append(d)
        m = jenis[int(r.integers(len(jenis)))]
        s = r.uniform(.8, 1.1) * (.85 if q[1] < 35 else 1)
        b.matsu(*q, s) if m == "matsu" else b.pohon(*q, kota.pohon_musim(m), s)


def tokyotower_nyata():
    kota.bahan_kota()
    bahan_menara()
    kota.SKALA = 1.0
    jalan = tanah()
    menara()
    daiden(43, 60)
    sangedatsumon(42.8, 88)
    ankokuden(58.5, 66)
    lonceng(59, 83), jizo(60, 73.5)
    kyozo(30.5, 75.5)
    somon(23.5, 82)
    toshogu(12, 67)
    kofun(6, 56)
    benten(20, 53.5)
    air_terjun(61, 52)
    for x, y, q in ((56.5, 48, 1.1), (65, 49, .9), (61, 44, 1)):
        b.pohon(x, y, kota.pohon_musim("momiji"), q)
    # taman & halaman: pohon pilihan (tidak menutupi ikon)
    for x, y, j, q in ((33.5, 64, "sakura", 1), (31.5, 88, "sakura", .9), (67, 88, "sakura", 1), (94, 84, "sakura", 1.15), (97, 70, "ginkgo", 1.1), (3, 88, "sakura", 1.1)):
        b.pohon(x, y, kota.pohon_musim(j), q)
    for x, y in ((35.5, 69), (50.5, 66)):
        b.matsu(x, y, .8)
    for x, y in ((38.6, 68), (47.4, 68), (38.4, 76), (47.6, 76)):
        b.lentera(x, y, .9), lampu(x, y, 3, 420)
    for x in (33.5, 52):
        b.lentera(x, 87, 1)
    # pelataran menara: koinobori (festival musim semi), warung, teropong, bangku
    if rakit.MUSIM in ("", "semi"):
        lama.koinobori(61, 70.5, 71, 9, 4), lama.koinobori(75.5, 85, 71, 9, 4)
    lama.teropong(83, 65)
    b.kios(73, 80, "#ec7fae", "buah", s=1), b.kios(85, 80, "#c8402f", "sayur", s=1)
    b.nobori(79, 78, "#ec7fae", "クレープ"), b.nobori(91, 78, "#c8402f", "たい焼き")
    b.payung(93, 73), b.bangku(74, 87, 0), b.bangku(86, 87, 0)
    papan(67, 65.5, "東京タワー"), papan(26, 66, "芝公園"), papan(6, 73, "丸山古墳", 1)
    kota.halte(19, 90, .75, tujuan="大門・増上寺前")
    kota.lampu_taman(((8, 88), (29, 88), (55, 88), (72, 88), (92, 88), (63, 73), (84, 70)))
    hutan(jalan, [(43, 74, 14, 17), (43, 52, 14, 10), (73, 60, 11, 14), (73, 35, 9, 30), (12, 72, 10, 14), (6, 57, 7, 7), (23, 57, 10, 10), (23.5, 80, 7, 6), (31, 74, 4, 6),
                  (58.5, 63, 7, 7), (60, 74, 7, 9), (61, 52, 6, 8), (59, 83, 6, 9), (76, 80, 15, 7), (67, 68, 20, 5), (19, 88, 6, 5)])
    for x, y, z, p in ((43, 60, 7, 2200), (43, 91, 7, 1500), (12, 72, 5, 900), (58, 68, 5, 700), (73, 80, 6, 900), (23.5, 84, 5, 500)):
        lampu(x, y, z, p)
