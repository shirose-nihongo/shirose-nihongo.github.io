"""Bagian dalam tempat-tempat di kota: bandara, stasiun, ramen, game center, elektronik, manga, maid cafe, department store, bioskop, oleh-oleh, dek Tokyo Tower, aula kuil, pos polisi.
Satuan dan alatnya sama dengan ruang.py (x -w/2..w/2, y -24 = depan .. 17 = dinding belakang). Semua merek rekaan."""
import math

import numpy as np

import rakit
import ruang as r
import sendagi as kota
from rakit import bahan, kain, rng
from ruang import P, R, WARNA, barisan, boneka, buku, cahaya, cangkang, karpet, meja_bulat, papan_nama, pigura, pop, tanam, tempat_sampah


def mulai(w, lantai, dinding, lis, h=10, pintu=4.5):
    r.bahan_ruang()
    bahan("papantulis", "#2c3b36", .9, .06)
    bahan("kacagelap", "#2c4358", .12, .04), bahan("kacakota", "#4f86ab", .12, .08)
    bahan("neon1", "#ff5fa8", .5, 0, nyala=1.6), bahan("neon2", "#5fd0ff", .5, 0, nyala=1.6), bahan("neon3", "#ffd84a", .5, 0, nyala=1.6)
    cangkang(w, -24, 17, h, lantai, dinding, lis, pintu, "kota")


def lampu(xs, daya=7000, warna=(1, .92, .8), z=10.5):
    for x in xs:
        for y in (-14, 5):
            cahaya(x, y, z, daya, warna)


def keset(teks, m, w=8.4):
    g = rakit.G(*P(0, 0), 0, r.K, "lantai")
    g.kotak(m, 0, -21.7, 0, w, 3.6, .1), g.tulis(teks, 0, -21.7, .12, min(1.15, w * .9 / len(teks)), "nasi", 0)
    g.selesai()


def dinding():
    return R(0, 16.9, kelas="solid")


def hias(*titik):
    for x, y, q, j in titik:
        g = R(x, y, 2, 2)
        tanam(g, 0, .8, q, j)
        g.selesai()


def rak(x, y, w, isi, teks, m, tinggi=.8):
    """rak barang tiga papan, kedua sisi tertutup"""
    g = R(x, y, w, 3)
    g.M = g.M @ rakit.Matrix.Diagonal((1, 1, tinggi, 1))
    g.kotak("logam", 0, 1.5, 0, w, 2.8, .4), g.kotak("nasi", 0, 1.9, .4, w, .3, 4.6)
    for a in (-w / 2, w / 2):
        g.kotak(m, a, 1.5, 0, .3, 3, 5.3)
    n = max(1, round(w / 6.2))
    for i, j in enumerate(isi):
        z = .5 + i * 1.55
        g.kotak("logam", 0, .8, z - .1, w, 1.7, .1)
        for k in range(n):
            barisan(g, (k - (n - 1) / 2) * w / n, .5, z, w / n - .4, j, .56)
    g.kotak("logam", 0, 1.9, 5, w + .4, 2.2, .15), papan_nama(g, teks, 0, .2, 4.9, min(w - 1, 1.1 * len(teks) + 2), m)
    g.selesai()


def kasir(x, y, w, m, teks="レジ", n=1, atas="kayumuda"):
    g = R(x, y, w, 3.4)
    g.kotak("nasi", 0, 1.7, 0, w, 3.4, 3.5), g.kotak(m, 0, -.05, .8, w, .15, .7), g.kotak(atas, 0, 1.7, 3.5, w + .4, 3.8, .25)
    for k in range(n):
        a = (k - (n - 1) / 2) * w / n
        g.kotak("karet", a, 2, 3.75, 2, 1.6, .5), g.kotak("karet", a, 2.4, 4.2, 2, .25, 1.5), g.kotak("layar", a, 2.25, 4.35, 1.75, .1, 1.2), g.kotak("biru", a, .7, 3.76, 1.8, .9, .06)
    g.tulis(teks, 0, -.2, 2.5, 1, m if m not in ("nasi", "putih") else "hitam")
    g.selesai()


def kursi(x, y, m, n=1, jarak=2.6):
    """kursi tinggi bulat di depan meja panjang"""
    for i in range(n):
        g = R(x + (i - (n - 1) / 2) * jarak, y, 1.5, 1.5)
        g.tiang("logam", 0, .75, 0, .6, .12, n=16), g.tiang("logam", 0, .75, .1, .13, 1.9), g.tiang(m, 0, .75, 2, .8, .4, n=20)
        g.selesai()


def bangku(x, y, n, m1, m2):
    g = R(x, y, n * 2.8, 2.4)
    for i in range(n):
        a, m = (i - (n - 1) / 2) * 2.8, m1 if i % 2 else m2
        g.kotak(m, a, 1.2, 1.5, 2.5, 2.1, .4), g.kotak(m, a, 2.2, 1.9, 2.5, .3, 1.9)
    for a in (-n * 1.2, n * 1.2):
        g.kotak("logam", a, 1.2, 0, .25, 1.9, 1.5)
    g.kotak("logam", 0, 1.2, 1.3, n * 2.7, .3, .25)
    g.selesai()


def koper(g, x, y, z, m, s=1):
    g.kotak(m, x, y, z + .2, 1.7 * s, .9 * s, 2.2 * s), g.kotak("nasi", x, y - .47 * s, z + .7 * s, 1.1 * s, .04, .5 * s)
    for q in (.7, 1.5):
        g.kotak("karet", x, y, z + q * s, 1.76 * s, .94 * s, .08)
    g.tabung("logam", [(x - .4 * s, y, z + 2.3 * s), (x - .4 * s, y, z + 3 * s), (x + .4 * s, y, z + 3 * s), (x + .4 * s, y, z + 2.3 * s)], .07, 6)


def mesin(x, y, m, teks, w=3.2, h=6.4, layar="layar"):
    """mesin berdiri dengan layar: tiket, QR, ATM"""
    g = R(x, y, w, 2.4)
    g.kotak(m, 0, 1.2, 0, w, 2.4, h), g.kotak("nasi", 0, -.03, .8, w * .86, .1, h * .62), g.kotak(layar, 0, -.12, h * .46, w * .68, .1, h * .22), g.kotak("karet", 0, -.12, h * .3, w * .5, .12, .3), g.kotak("karet", 0, -.2, h * .16, w * .5, .3, .5)
    g.tulis(teks, 0, -.1, h * .88, min(.95, w * .85 / len(teks)), "nasi")
    g.selesai()


def gantung(d, teks, x, z, w, m, sub=""):
    d.kotak(m, x, -.3, z, w, .3, 1.7), d.tulis(teks, x, -.52, z + (1.05 if sub else .85), 1.05, "nasi")
    if sub:
        d.tulis(sub, x, -.52, z + .36, .5, "nasi")


# ---------------------------------------------------------------- bandara: alur kedatangan dari kiri ke kanan
def bandara():
    mulai(68, "ubin", "putih", "biru", 11, 5)
    d = dinding()
    for a in (-28, -19, -10, -1, 8):   # jendela ke apron
        d.kotak("langit", a, -.1, 4.2, 8, .12, 4.4), d.kotak("nasi", a, -.2, 4.2, .2, .12, 4.4)
    for a, m in ((-23, "tomat"), (-4, "hijautoko")):   # pesawat di balik kaca
        d.tabung("nasi", [(a - 5, -.3, 5.6), (a - 4, -.3, 5.8), (a + 4, -.3, 5.8), (a + 5.4, -.3, 5.5)], [.3, .8, .8, .25], 16), d.mesh(m, [(a - 4.6, -.45, 6.2), (a - 3, -.45, 6.2), (a - 4.4, -.45, 8), (a - 5.3, -.45, 8)], [(0, 1, 2, 3)])
        for k in range(8):
            d.kotak("biru", a - 2.6 + k * .8, -1.12, 5.9, .34, .06, .3)
    d.kotak("karet", 22, -.2, 4, 18, .3, 5)   # papan jadwal
    d.tulis("到着  ARRIVALS", 22, -.42, 8.3, .9, "kuningcat")
    for i, (a, b, c, m) in enumerate((("08:10", "ジャカルタ", "到着", "hijautoko"), ("08:45", "バリ", "到着", "hijautoko"), ("09:20", "スラバヤ", "遅延", "tomat"), ("09:55", "メダン", "定刻", "nasi"))):
        z = 7.2 - i * .85
        d.tulis(a, 16.2, -.42, z, .68, "nasi", tebal=.01), d.tulis(b, 21.6, -.42, z, .62, "nasi", tebal=.01), d.tulis(c, 28, -.42, z, .68, m, tebal=.01)
    gantung(d, "入国審査", -23, 9, 16, "biru", "IMMIGRATION"), gantung(d, "手荷物受取所", 0, 9, 16, "jingga", "BAGGAGE CLAIM")
    d.selesai()
    for i, x in enumerate((-29, -22.6, -16.2)):   # loket imigrasi
        g = R(x, 5.6, 4.6, 4)
        g.kotak("nasi", 0, 2, 0, 4.6, 4, 3.4), g.kotak("biru", 0, -.04, 1.2, 4.6, .12, .7), g.kotak("kayumuda", 0, 1.8, 3.4, 5, 4.2, .22), g.kotak("kacabening", 0, .7, 3.6, 4.4, .1, 2.6)
        g.kotak("karet", 1.1, 2.4, 3.6, 1.7, .2, 1.3), g.kotak("layar", 1.1, 2.26, 3.75, 1.5, .06, 1), g.kotak("karet", -1.3, .2, 3.62, .9, .6, .5), g.kotak("neon2", -1.3, -.12, 3.75, .5, .06, .25)
        g.kotak("biru", 0, 2, 6.3, 4.6, .4, 1.1), g.tulis(str(i + 1), 0, 1.76, 6.85, .95, "nasi")
        for a in (-2.1, 2.1):
            g.kotak("logam", a, 2, 3.6, .14, .3, 2.8)
        g.selesai()
    for y in (.6, -3.4):   # tali antrean
        g = R(-22.6, y, 17, .8, "occ")
        for a in np.linspace(-8, 8, 5):
            g.tiang("logam", a, .4, 0, .45, .12, n=14), g.tiang("logam", a, .4, .1, .11, 2.1), g.gumpal("logam", a, .4, 2.3, .2, 1, 0, 8)
        for a in np.linspace(-8, 4, 4):
            g.tabung("biru", [(a, .4, 2), (a + 2, .4, 1.7), (a + 4, .4, 2)], .13, 6)
        g.selesai()
    g = R(1, 1, 24, 10)   # ban berjalan bagasi (oval)
    n = 44
    luar = [(math.cos(t) * 5 + (7 if math.cos(t) > 0 else -7), 5 + math.sin(t) * 5) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    dlm = [(math.cos(t) * 2.4 + (7 if math.cos(t) > 0 else -7), 5 + math.sin(t) * 2.4) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    g.mesh("logam", [(a, b, z) for a, b in luar for z in (0, 1.7)], [(i * 2, (i * 2 + 2) % (2 * n), (i * 2 + 3) % (2 * n), i * 2 + 1) for i in range(n)])
    g.mesh("karet", [(*p, 1.72) for q in zip(luar, dlm) for p in q], [(i * 2, (i * 2 + 2) % (2 * n), (i * 2 + 3) % (2 * n), i * 2 + 1) for i in range(n)])
    g.kotak("nasi", 0, 5, 0, 14, 4.8, 2.6), g.tiang("nasi", -7, 5, 0, 2.4, 2.59, n=24), g.tiang("nasi", 7, 5, 0, 2.4, 2.59, n=24), g.kotak("karet", 0, 5, 2.6, 5, .4, 2), g.tulis("GA874 ジャカルタ", 0, 4.75, 3.6, .55, "kuningcat")
    for i, (a, q) in enumerate(((-9, 1.4), (-5.4, 1.2), (-1.6, 1.2), (2.6, 1.2), (6.8, 1.2), (10.4, 2.6), (-10.8, 5.6), (10.6, 6.6))):
        koper(g, a, q, 1.72, WARNA[(i * 2) % 8], .9)
    g.selesai()
    g = R(22, 5, 18, 3.6)   # meja bea cukai
    g.kotak("logam", 0, 1.8, 0, 18, 3.6, 3), g.kotak("hijautoko", 0, -.04, .8, 18, .12, 1.7), g.kotak("nasi", 0, 1.8, 3, 18.4, 3.8, .22), g.tulis("税関  CUSTOMS", 0, -.18, 1.65, 1.1, "nasi")
    koper(g, -5.6, 1.8, 3.2, "jingga", .85), g.kotak("karet", 5, 2.2, 3.2, 2.2, 1.4, 1.5), g.kotak("layar", 5, 1.46, 3.5, 1.8, .06, 1), g.tiang("kuningcat", .6, 1.6, 3.2, .7, .5, n=16)
    g.selesai()
    for x in (13.6, 18, 22.4, 26.8):   # kios QR Visit Japan Web
        mesin(x, -8.4, "tomat", "QRコード", 3.3, 5.8)
    bangku(-22, -14.6, 5, "biru", "langit"), bangku(-22, -19.4, 5, "biru", "langit")
    g = R(26, -17.6, 5.4, 1.4)   # papan penjemput: lembaga pendukung terdaftar
    for a in (-2.2, 2.2):
        g.kotak("logam", a, .6, 0, .22, .8, 5)
    g.kotak("hijautoko", 0, .5, 2, 5.4, .2, 3.4), g.kotak("nasi", 0, .38, 2.2, 5, .06, 3), g.tulis("登録支援機関", 0, .3, 4.5, .72, "hijautoko", tebal=.01), g.tulis("シロセ サポート", 0, .3, 3.6, .56, "hitam", tebal=.01), g.tulis("ようこそ日本へ", 0, .3, 2.75, .6, "tomat", tebal=.01)
    g.selesai()
    g = R(-9.4, -12, 6, 3)   # troli koper
    for a in (-1.6, 1.6):
        g.kotak("logam", a, 1.4, .5, 2.4, 2.6, .18), g.tabung("logam", [(a - 1, 2.6, .5), (a - 1, 2.8, 3), (a + 1, 2.8, 3), (a + 1, 2.6, .5)], .1, 6)
        for p in (-.9, .9):
            g.gumpal("karet", a + p, .5, .25, .25, 1, 0, 8)
    koper(g, 1.6, 1.3, .7, "fuji", .9), koper(g, -1.6, 1.3, .7, "kuningcat", .8)
    g.selesai()
    g = rakit.G(*P(0, 0), 0, r.K, "lantai")   # garis penunjuk
    for k in range(9):
        g.kotak("kuningcat", -26 + k * 6.4, -6.2, 0, 4, .4, .03)
    g.selesai()
    hias((-31.6, 13, 1.4, 1), (31, 12.6, 1.3, 0), (-31.6, -21, 1.3, 0), (9, -20.6, 1.1, 2)), tempat_sampah(-11.6, -20.4)
    keset("ようこそ日本へ", "biru", 9.4), lampu((-24, 0, 24), 9000, (1, .95, .88))


# ---------------------------------------------------------------- stasiun kereta
def stasiun():
    mulai(64, "ubin", "putih", "hijautoko", 10.5, 5)
    d = dinding()
    gantung(d, "きっぷうりば", -18, 8.4, 22, "hijautoko", "TICKETS")
    d.kotak("nasi", 14, -.1, 3.6, 28, .2, 5.6)   # peta jalur melingkar
    d.tulis("路線図", 3, -.3, 8.5, .85, "hitam", tebal=.01)
    for m, q, c in (("hijautoko", 1.9, 0), ("jingga", 1.2, 1), ("biru", .6, 2)):
        t = np.linspace(0, 2 * math.pi, 33)
        d.tabung(m, [(14 + math.cos(k) * (11.6 - c * 3), -.34, 6 + math.sin(k) * q) for k in t] if c == 0 else [(2 + c, -.34, 5.4 + c * .5), (12, -.34, 6.4 - c * .5), (26.4 - c, -.34, 5.2 + c * .4)], .13, 6)
    for a, z, t_ in ((3, 6.4, "渋谷"), (6.4, 4.8, "新宿"), (14, 4.6, "池袋"), (22, 5, "上野"), (25, 6.6, "秋葉原"), (14, 7.6, "東京")):
        kota.cakram(d, "tomat", a, -.4, z, .3, .08, 12), d.tulis(t_, a, -.44, z + .62, .56, "hitam", tebal=.01)
    d.selesai()
    for i, x in enumerate((-27, -22.6, -18.2, -13.8, -9.4)):
        mesin(x, 11.6, "hijautoko" if i < 3 else "jingga", "きっぷ" if i < 3 else "チャージ", 3.8, 7.4)
    for x in np.arange(-25, 13, 4.6):   # gerbang tiket
        g = R(x, -1.6, 1.4, 6.4)
        g.kotak("logam", 0, 3.2, 0, 1.3, 6.4, 3), g.kotak("nasi", 0, 3.2, 3, 1.4, 6.4, .2), g.kotak("neon2", 0, .8, 3.2, .8, 1, .08), g.kotak("neon1" if int(x) % 2 else "neon3", 0, -.05, 2, .7, .08, .5), g.kotak("karet", 0, 3.4, 1.4, 1.36, 1, .5)
        for q in (2, 4.4):
            g.kotak("jingga", 1.05, q, 1.3, .9, .12, 1.1)
        g.selesai()
    g = R(19.4, -1.8, 9, 7)   # loket petugas
    g.kotak("nasi", 0, 3.5, 0, 9, 7, 3.4), g.kotak("hijautoko", 0, -.04, 1, 9, .1, .7), g.kotak("kacabening", 0, .1, 3.5, 8.6, .1, 3), g.kotak("nasi", 0, 3.5, 6.5, 9.4, 7.4, .5), g.kotak("hijautoko", 0, -.3, 6.6, 9.4, .2, 1.3), g.tulis("駅員  案内", 0, -.5, 7.25, .9, "nasi")
    for a in (-4.3, 4.3):
        for q in (.3, 6.7):
            g.kotak("logam", a, q, 3.4, .25, .25, 3.2)
    g.selesai()
    for i, (x, m) in enumerate(((27, "tomat"), (30, "biru"))):
        g = R(x, 8.6, 2.8, 2.6)
        g.kotak(m, 0, 1.3, 0, 2.8, 2.6, 6.4), g.kotak("nasi", 0, -.03, 2.4, 2.4, .1, 3.6)
        for z in (2.5, 3.7, 4.9):
            barisan(g, 0, -.1, z, 2.3, "botol")
        g.kotak("karet", 0, -.1, .8, 1.8, .2, .8)
        g.selesai()
    rak(22, -13.4, 14, ("onigiri", "kotak", "kantong"), "売店", "jingga", .72)
    bangku(-20, -13, 6, "hijautoko", "nasi"), bangku(-20, -18.6, 6, "hijautoko", "nasi")
    g = rakit.G(*P(0, 0), 0, r.K, "lantai")   # ubin pemandu tunanetra
    for k in range(26):
        g.kotak("kuningcat", -26 + k * 1.6, -5.4, 0, 1.5, 1.2, .08)
    for k in range(8):
        g.kotak("kuningcat", 0, -7 - k * 1.6, 0, 1.2, 1.5, .08)
    g.selesai()
    for i in range(2):   # loker koin
        g = R(15 + i * 6, 12.4, 5.6, 3, "solid")
        g.kotak("logam", 0, 1.5, 0, 5.6, 3, 3)
        for a in range(4):
            for z in range(2):
                g.kotak("jingga" if (a + z + i) % 3 else "nasi", -2.1 + a * 1.4, -.03, .2 + z * 1.4, 1.24, .1, 1.25), g.kotak("karet", -1.7 + a * 1.4, -.12, .7 + z * 1.4, .16, .08, .3)
        g.selesai()
    hias((-29.6, -20.6, 1.3, 1), (29.6, -20.6, 1.3, 0)), tempat_sampah(9.4, -20)
    keset("改札口", "hijautoko", 7), lampu((-22, 0, 22), 8600, (1, .96, .9))


# ---------------------------------------------------------------- kedai ramen
def mangkuk(g, x, y, z, s=1):
    g.tiang("tomat", x, y, z, .42 * s, .5 * s, .82 * s, 20), g.tiang("jingga", x, y, z + .46 * s, .74 * s, .05, n=20)
    for k in range(3):
        g.tabung("kuningcat", [(x - .5 * s + k * .16, y - .2 * s, z + .52 * s), (x + k * .1, y + .1 * s, z + .6 * s), (x + .4 * s, y - .3 * s + k * .2, z + .52 * s)], .06 * s, 5)
    g.gumpal("nasi", x + .3 * s, y + .3 * s, z + .56 * s, .24 * s, .6, 0, 8), g.gumpal("jingga", x + .3 * s, y + .3 * s, z + .66 * s, .12 * s, .6, 0, 6), g.kotak("karet", x - .4 * s, y + .45 * s, z + .5 * s, .5 * s, .06, .6 * s), g.gumpal("daun", x - .1 * s, y - .4 * s, z + .56 * s, .16 * s, .6, .1, 6), g.tiang("sakura", x - .45 * s, y - .05, z + .54 * s, .2 * s, .06, n=12)


def ramen():
    mulai(52, "kayu", "krem", "kayutua", 9.6, 4)
    d = dinding()
    d.kotak("tomat", 0, -.2, 8.2, 34, .3, 1.5), d.tulis("ラーメン シロセ軒", 0, -.42, 8.95, 1.15, "nasi")
    for i, (t_, h) in enumerate((("醤油", 850), ("味噌", 900), ("鶏", 880), ("つけ麺", 950), ("餃子", 400), ("味玉", 150), ("替玉", 120))):   # menu kertas
        a = -15 + i * 5
        d.kotak("nasi", a, -.1, 4.7, 2.6, .08, 3.2), d.kotak("tomat", a, -.16, 7.7, 2.6, .05, .25), d.tulis(t_, a, -.2, 6.8, 1, "hitam", tebal=.01), d.tulis(f"{h}円", a, -.2, 5.4, .7, "tomat", tebal=.01)
    pigura(d, 22, -.1, 4.6, 5, 3.6, "fuji"), kota.cakram(d, "nasi", -22, -.1, 6.4, 1.1, .1, 24), d.kotak("hitam", -22, -.22, 6.4, .08, .05, .8), d.kotak("hitam", -21.7, -.22, 6.36, .6, .05, .08)
    d.selesai()
    g = R(0, 11.4, 34, 3.4, "solid")   # dapur
    g.kotak("logam", 0, 1.7, 0, 34, 3.4, 3.3), g.kotak("nasi", 0, 1.7, 3.3, 34, 3.4, .12)
    for a, s in ((-13, 1.5), (-9.4, 1.5), (-5.6, 1.2)):   # panci kuah
        g.tiang("logam", a, 1.7, 3.4, s, 2.1, n=26), g.tiang("jingga", a, 1.7, 5.4, s * .9, .12, n=26), g.gumpal("daun", a + .3, 1.5, 5.5, .25, .5, .1, 6)
    for k in range(4):
        g.tiang("anyam", -1.6 + k * 1.3, 1.5, 3.4, .45, .9, .55, 14)
    for k in range(6):
        for z in range(4):
            g.tiang("tomat", 4.6 + k * 1.7, 2, 3.4 + z * .28, .5, .3, .72, 18)
    g.kotak("kayumuda", 15.2, 1.4, 3.4, 2.6, 1.8, .2), g.kotak("sakura", 15, 1.4, 3.6, 1.2, .8, .5)
    g.selesai()
    g = R(0, 1.4, 38, 3)   # meja panjang
    g.kotak("kayutua", 0, 1.5, 0, 38, 2.6, 3.3), g.kotak("kayumuda", 0, 1.5, 3.3, 38.6, 3.2, .3), g.kotak("kayumuda", 0, 2.7, 3.6, 38.6, .8, .9)
    for a in np.arange(-17, 17.5, 1.6):
        g.kotak("papan", a, .16, .4, 1.3, .1, 2.5)
    for i, a in enumerate(np.arange(-15, 16, 6)):
        if i % 2 == 0:
            mangkuk(g, a, 1, 3.6, 1.15)
            g.tabung("kayutua", [(a + 1.2, .3, 3.66), (a + 1.2, 1.8, 3.66)], .05, 5)
        g.tiang("nasi", a + 2.6, 1.4, 3.6, .3, .8, n=12), g.tiang("tomat", a + 3.3, 1.4, 3.6, .22, .7, n=10), g.kotak("karet", a + 2.9, 2.2, 3.6, 1.2, .5, .7)
    g.selesai()
    kursi(0, -1.2, "tomat", 12, 3)
    for x, y in ((-15, -13.4), (-1, -14.4), (13, -13.4)):   # meja kotak
        g = R(x, y, 6, 4)
        g.kotak("kayumuda", 0, 2, 2.7, 6, 4, .3), g.kotak("kayutua", 0, 2, 0, .5, .5, 2.7), g.kotak("kayutua", 0, 2, 0, 3, 2, .2)
        mangkuk(g, -1.4, 1.5, 3), mangkuk(g, 1.5, 2.4, 3), g.tiang("tomat", 0, 3.2, 3, .22, .8, n=10)
        for k in range(4):
            g.gumpal("krem", -.6 + k * .4, .8, 3.12, .22, .6, 0, 8)
        g.selesai()
        for s in (-1, 1):
            g = R(x + s * 4.4, y + .9, 2, 2)
            g.kotak("kayutua", 0, 1, 1.5, 2, 2, .3), g.kotak(kain("#b8323a"), 0, 1, 1.8, 1.8, 1.8, .2)
            for p in (-.8, .8):
                for q in (.25, 1.75):
                    g.kotak("kayutua", p, q, 0, .2, .2, 1.5)
            g.selesai()
    mesin(-23, -3, "tomat", "食券", 3.6, 6.6)
    g = R(23, 6, 3.4, 3)   # rak manga + air minum
    g.kotak("kayutua", 0, 1.5, 0, 3.4, 3, 3.4), buku(g, 0, .5, .4, 3, 1.3), buku(g, 0, .5, 1.9, 3, 1.3), g.tiang("kacabening", -.6, 1.4, 3.4, .55, 1.6, n=16), g.tiang("airjernih", -.6, 1.4, 3.4, .5, 1.1, n=16)
    for k in range(3):
        g.tiang("kacabening", .6, .9 + k * .5, 3.4, .22, .6, n=10)
    g.selesai()
    for a in (-12, -4, 4, 12):   # lampion di atas meja panjang
        g = R(a, 4.4, .1, .1, "hias")
        g.gumpal("lampion", 0, 0, 7.4, .85, 1.15, 0, 14), g.tiang("karet", 0, 0, 8.3, .3, .2, n=12), g.tiang("karet", 0, 0, 6.3, .3, .2, n=12)
        g.selesai()
    hias((-24, 13.4, 1.1, 1), (-23.4, -20.4, 1.2, 0), (23.6, -20.4, 1.2, 1)), keset("いらっしゃいませ", "tomat", 8.4)
    lampu((-16, 0, 16), 5200, (1, .76, .48), 9.4)


# ---------------------------------------------------------------- game center
def capit(x, y, m):
    """mesin capit"""
    g = R(x, y, 5.4, 4.4)
    g.kotak(m, 0, 2.2, 0, 5.4, 4.4, 2.6), g.kotak("nasi", 0, -.05, .3, 1.8, .1, 1.3), g.kotak("karet", 0, -.12, .5, 1.4, .08, .9), g.kotak("nasi", 0, -.3, 2.5, 5, .9, .25), g.gumpal("tomat", -1.3, -.4, 2.95, .26, 1, 0, 8), g.tiang("karet", -1.3, -.4, 2.7, .06, .25), g.tiang("kuningcat", 1.2, -.4, 2.74, .3, .12, n=14)
    for i in range(7):
        boneka(g, -1.9 + (i % 4) * 1.25, 1.1 + (i // 4) * 1.5, 2.6, WARNA[(i * 3 + int(abs(x))) % 8], .55)
    for a in (-2.6, 2.6):
        for q in (.1, 4.3):
            g.kotak(m, a, q, 2.6, .22, .22, 4)
    g.kotak("kacabening", 0, .05, 2.7, 5.1, .06, 3.8), g.tabung("logam", [(.4, 2.2, 6.6), (.4, 2.2, 5.4)], .1, 6)
    for t in (0, 2.1, 4.2):
        g.tabung("logam", [(.4, 2.2, 5.4), (.4 + math.cos(t) * .6, 2.2 + math.sin(t) * .6, 5), (.4 + math.cos(t) * .3, 2.2 + math.sin(t) * .3, 4.5)], .06, 5)
    g.kotak(m, 0, 2.2, 6.6, 5.6, 4.6, 1), g.kotak("neon3", 0, -.15, 6.7, 4.6, .1, .8), g.tulis("UFOキャッチャー", 0, -.24, 7.1, .58, "tomat", tebal=.01)
    g.selesai()


def arkade(x, y, m, n=1):
    g = R(x, y, n * 3.2, 3.4)
    for i in range(n):
        a, c = (i - (n - 1) / 2) * 3.2, (m, "biru", "fuji", "magenta")[i % 4]
        g.kotak(c, a, 2.2, 0, 2.8, 2.4, 5.8), g.kotak(c, a, .8, 0, 2.8, 1.6, 2.5), g.kotak("karet", a, .8, 2.5, 2.7, 1.5, .2), g.kotak("karet", a, .98, 3, 2.4, .12, 1.9), g.kotak(("neon2", "neon1", "neon3")[i % 3], a, .9, 3.15, 2.1, .06, 1.6)
        g.gumpal("tomat", a - .7, .6, 3.05, .2, 1, 0, 8), g.tiang("karet", a - .7, .6, 2.7, .05, .3)
        for k in range(3):
            g.tiang(("kuningcat", "hijautoko", "nasi")[k], a + .1 + k * .42, .6, 2.7, .15, .1, n=10)
        g.kotak("neon3", a, .92, 5.1, 2.5, .1, .6), g.kotak("nasi", a, .4, 4, .5, .02, .4), g.kotak("tomat", a, .84, 3.6 + .3 * (i % 3), .5, .03, .4)
    g.selesai()


def gamecenter():
    mulai(62, "ubin", "fuji", "magenta", 10.5, 5)
    d = dinding()
    d.kotak("karet", 0, -.2, 7.6, 40, .3, 2.2), d.tulis("ゲームセンター SHIROSE", 0, -.42, 8.7, 1.5, "neon1")
    for a in (-24, 24):
        for k, m in enumerate(("neon1", "neon2", "neon3")):
            d.tabung(m, [(a - 4 + k * .5, -.3, 5 + k * .5), (a, -.3, 8.6 - k * .5), (a + 4 - k * .5, -.3, 5 + k * .5), (a - 4 + k * .5, -.3, 5 + k * .5)], .12, 6)
    d.selesai()
    for i, x in enumerate((-26, -19.6, -13.2, -6.8)):
        capit(x, 9.8, ("tomat", "kuningcat", "sakura", "biru")[i])
    arkade(7, 11, "tomat", 5), arkade(-19, -2.4, "hijautoko", 6), arkade(-19, -14, "jingga", 6)
    kursi(7, 8.6, "karet", 5, 3.2), kursi(-19, -4.8, "karet", 6, 3.2), kursi(-19, -16.4, "karet", 6, 3.2)
    g = R(23, 9, 9, 5)   # drum taiko
    g.kotak("tomat", 0, 3.6, 0, 9, 2.4, 6.6), g.kotak("nasi", 0, 2.3, 3.4, 7.6, .1, 2.6), g.kotak("neon2", 0, 2.2, 3.6, 7.2, .1, 2.2), g.tulis("太鼓", 0, 2.1, 4.7, 1.5, "tomat", tebal=.01), g.kotak("neon3", 0, 2.2, 6, 8, .1, .5)
    for a in (-2.2, 2.2):
        g.tabung("kayumuda", [(a, .1, 2.5), (a, 1.9, 2.8)], 1.35, 24), g.tabung("nasi", [(a, .02, 2.5), (a, .12, 2.5)], 1.15, 24), g.tabung("tomat", [(a, 0, 2.5), (a, .04, 2.5)], .5, 16), g.kotak("tomat", a, 1.2, 0, 1.6, 1.4, 1.4)
    g.selesai()
    for x, m in ((14.4, "biru"), (20.4, "tomat"), (26.4, "hijautoko")):   # balapan mobil
        g = R(x, -4, 4.4, 7)
        g.kotak(m, 0, 5.8, 0, 4.2, 2, 6), g.kotak("neon2", 0, 4.75, 3, 3.6, .08, 2.4), g.kotak("karet", 0, 4.7, 3.2, 1, .06, .5), g.kotak(m, 0, 3.8, 0, 3.4, 2.4, 2.4), g.tabung("karet", [(math.cos(t) * .7, 2.5, 3 + math.sin(t) * .7) for t in np.linspace(0, 6.3, 17)], .12, 6)
        g.kotak("karet", 0, 1.2, .6, 2.2, 2, .8), g.kotak(m, 0, .3, 1, 2.2, .5, 2.6), g.kotak(m, 0, 2.4, 0, 2.6, 4.6, .6), g.kotak("neon3", 0, 4.74, 5.4, 3.8, .1, .5)
        g.selesai()
    kasir(20, -15, 15, "magenta", "両替・景品", 2)
    g = R(9.4, -13.4, 3.4, 2.6)
    g.kotak("kuningcat", 0, 1.3, 0, 3.4, 2.6, 6), g.kotak("nasi", 0, -.03, 1.6, 2.6, .1, 3), g.kotak("layar", 0, -.1, 3.2, 1.8, .06, 1), g.tulis("両替", 0, -.1, 5.3, .95, "tomat"), g.kotak("karet", 0, -.1, 1.9, 1.4, .1, .5)
    g.selesai()
    g = rakit.G(*P(0, 0), 0, r.K, "lantai")
    for k in range(7):
        g.tiang(("neon1", "neon2", "neon3")[k % 3], -3 + (k % 2) * 6, -18 + k * 3.6, 0, .9, .05, n=24)
    g.selesai()
    keset("いらっしゃいませ", "magenta", 9), lampu((-22, 0, 22), 6400, (.92, .76, 1))


# ---------------------------------------------------------------- toko elektronik
def elektronik():
    mulai(64, "ubin", "putih", "tomat", 10.5, 5)
    d = dinding()
    d.kotak("tomat", 0, -.2, 8.6, 62, .3, 1.5), d.tulis("シロセ電機   安い！   ポイント10倍", 0, -.42, 9.35, 1.1, "kuningcat")
    d.selesai()
    g = R(-12, 13, 36, 3, "solid")   # dinding TV
    g.kotak("nasi", 0, 1.6, 0, 36, 2.8, 1.6), g.kotak("karet", 0, 2.6, 1.6, 36, .4, 6.6)
    for i, a in enumerate(np.arange(-15, 16, 6)):
        for j, z in enumerate((1.9, 5)):
            g.kotak("karet", a, 2.2, z, 5.4, .3, 2.8), g.kotak(("neon2", "layar", "neon1", "hijautoko", "langit", "jingga")[(i + j * 2) % 6], a, 2, z + .15, 5.1, .1, 2.5)
            if (i + j) % 3 == 0:
                g.mesh("nasi", [(a - 1.8, 1.92, z + .5), (a + 1.8, 1.92, z + .5), (a, 1.92, z + 2.1)], [(0, 1, 2)])
            elif (i + j) % 3 == 1:
                g.gumpal("tomat", a, 1.9, z + 1.4, .7, 1, 0, 14)
        g.kotak("kuningcat", a, .1, .5, 2.8, .1, .8), g.tulis(f"{(i * 3 + 4)}9,800円", a, 0, .9, .5, "tomat", tebal=.01)
    g.selesai()
    g = R(20, 12.6, 21, 3.4, "solid")   # mesin cuci & kulkas
    for i in range(4):
        a = -8.8 + i * 3.4
        g.kotak("nasi", a, 1.7, 0, 3, 3, 4), g.tabung("logam", [(a, .1, 1.9), (a, .3, 1.9)], 1.1, 24), g.tabung("kacagelap", [(a, .04, 1.9), (a, .2, 1.9)], .85, 24), g.kotak("layar", a + .6, .14, 3.3, 1, .06, .35), g.kotak("kuningcat", a, 1.7, 4, 1.6, .1, .7)
    for i, m in enumerate(("logam", "nasi", "tomat")):
        a = 4.4 + i * 3
        g.kotak(m, a, 1.7, 0, 2.7, 3, 7.4), g.kotak("karet", a, .14, 4.4, 2.7, .1, .1), g.kotak("karet", a - 1, .04, 4.8, .14, .14, 1.4), g.kotak("karet", a - 1, .04, 2.6, .14, .14, 1.4)
    g.selesai()
    for x, y, jenis in ((-20, .8, 0), (-20, -10.4, 1), (0, 1.4, 2), (0, -10, 0)):   # meja pajang: HP, laptop, kamera
        g = R(x, y, 15, 4.6)
        g.kotak("nasi", 0, 2.3, 0, 14.4, 4.2, 2.8), g.kotak("kayumuda", 0, 2.3, 2.8, 15, 4.6, .25), g.kotak(("biru", "jingga", "hijautoko")[jenis], 0, .1, 1.1, 14.4, .15, 1.2), g.tulis(("スマホ", "パソコン", "カメラ")[jenis], 0, 0, 1.7, .95, "nasi")
        for i in range(12 if jenis != 1 else 8):
            n = 6 if jenis != 1 else 4
            a, q = (i % n - (n - 1) / 2) * 14 / n, 1.2 + (i // n) * 2.2
            if jenis == 0:
                g.kotak("logam", a, q + .2, 3.05, .5, .5, .5), g.kotak("karet", a, q, 3.4, .95, .1, 1.7), g.kotak(("neon2", "neon1", "layar")[i % 3], a, q - .07, 3.5, .8, .04, 1.45)
            elif jenis == 1:
                g.kotak("logam", a, q, 3.05, 2.2, 1.4, .12), g.kotak("karet", a, q - .1, 3.18, 1.9, .8, .03), g.kotak("logam", a, q + .7, 3.1, 2.2, .1, 1.5), g.kotak(("layar", "neon2")[i % 2], a, q + .63, 3.22, 2, .04, 1.25)
            else:
                g.kotak("karet", a, q, 3.05, 1.4, .7, .95), g.tabung("karet", [(a, q - .3, 3.5), (a, q - .85, 3.5)], .4, 16), g.tabung("kacakota", [(a, q - .85, 3.5), (a, q - .9, 3.5)], .3, 16), g.kotak("karet", a, q, 4, .5, .5, .22)
        g.selesai()
    kasir(22, -.6, 17, "tomat", "レジ・免税", 2)
    rak(22, -14, 16, ("kotak", "kotak", "kotak"), "イヤホン・充電器", "biru", .8)
    hias((-30, -20.6, 1.2, 1), (10.6, -20.6, 1, 0)), keset("いらっしゃいませ", "tomat", 9), lampu((-22, 0, 22), 9000, (1, .97, .92))


# ---------------------------------------------------------------- toko manga & figur
def manga():
    mulai(58, "kayu", "krem", "biru", 10, 4.5)
    d = dinding()
    d.kotak("biru", 0, -.2, 8.2, 40, .3, 1.5), d.tulis("まんが・アニメ・フィギュア", 0, -.42, 8.95, 1.1, "nasi")
    d.selesai()
    for x in (-21, -8.4, 4.2):   # rak dinding
        g = R(x, 13, 12, 3.4, "solid")
        g.kotak("kayutua", 0, 2.6, 0, 12, .5, 7.6)
        for z in (0, 1.85, 3.7, 5.55, 7.4):
            g.kotak("kayumuda", 0, 1.6, z, 12, 2.4, .2)
        for z in (.2, 2.05, 3.9, 5.75):
            buku(g, 0, .9, z, 11.6, 1.5)
        for a in (-6, 6):
            g.kotak("kayutua", a, 1.6, 0, .25, 2.6, 7.6)
        g.selesai()
    g = R(20, 12.4, 15, 3.8, "solid")   # lemari kaca figur
    g.kotak("karet", 0, 1.9, 0, 15, 3.6, 1), g.kotak("nasi", 0, 3.6, 1, 15, .2, 6.6), g.kotak("karet", 0, 1.9, 7.6, 15, 3.6, .4), g.kotak("strip", 0, 1.6, 7.5, 14, .4, .12)
    for z in (1, 3.2, 5.4):
        g.kotak("kacabening", 0, 1.9, z, 14.8, 3.2, .1)
        for i in range(7):
            a, m = -6 + i * 2, WARNA[(i * 2 + int(z)) % 8]
            g.tiang("karet", a, 1.6, z + .1, .55, .12, n=16), g.kotak(m, a, 1.6, z + .22, .6, .4, .75), g.gumpal("salem", a, 1.6, z + 1.2, .32, 1, 0, 10), g.gumpal(WARNA[(i * 3 + 1) % 8], a, 1.72, z + 1.32, .36, .9, .05, 10), g.kotak(m, a + .42, 1.6, z + .6, .5, .16, .16)
    g.kotak("kacabening", 0, .1, 1, 14.8, .06, 6.6)
    g.selesai()
    for y in (2, -6.6, -15.2):   # rak pulau
        g = R(-12.6, y, 24, 3.2)
        g.kotak("kayutua", 0, 1.8, 0, 24, 2.8, .5), g.kotak("kayutua", 0, 2.2, .5, 24, .4, 3.6)
        for i, z in enumerate((.6, 2.3)):
            g.kotak("kayumuda", 0, 1, z - .1, 24, 1.7, .12)
            for k in range(15):
                m = WARNA[int(rng.integers(9))]
                g.kotak(m, -11 + k * 1.57, .7, z, 1.3, .3, 1.45), g.kotak("nasi", -11 + k * 1.57, .52, z + 1, 1.05, .04, .3), g.gumpal(("salem", "nasi")[k % 2], -11 + k * 1.57, .54, z + .52, .32, 1, 0, 6)
        g.kotak("kayumuda", 0, 1.8, 4.1, 24.4, 2.4, .2)
        for k in range(4):
            r.tumpukan(g, -9 + k * 6, 1.8, 4.3, 3)
        papan_nama(g, ("少年まんが", "少女まんが", "N5で読める")[(2 - int(y)) // 8 % 3], 0, .2, 3.9, 8, ("tomat", "magenta", "hijautoko")[(2 - int(y)) // 8 % 3])
        g.selesai()
    kasir(18, .6, 14, "biru", "レジ", 2)
    g = R(16.6, -10, 11, 4)   # meja baca dan boneka
    g.kotak("kayumuda", 0, 2, 2.4, 11, 4, .3)
    for a in (-5, 5):
        g.kotak("kayutua", a, 2, 0, .4, 3.6, 2.4)
    r.tumpukan(g, -3.6, 2, 2.7, 5), r.tumpukan(g, -1.4, 2.4, 2.7, 3), boneka(g, 1.6, 2, 2.7, "sakura", .8), boneka(g, 3.8, 2, 2.7, "langit", .8)
    g.selesai()
    for i in range(3):   # kapsul gacha
        g = R(9.4 + i * 3, -19.6, 2.6, 2.4)
        g.kotak(("tomat", "kuningcat", "biru")[i], 0, 1.2, 0, 2.6, 2.4, 2.4), g.tiang("nasi", 0, -.05, 1.3, .1, .1), g.kotak("nasi", 0, -.05, .8, 1.5, .1, 1.1), g.kotak("kacabening", 0, 1.2, 2.4, 2.4, 2.2, 2.2), g.kotak(("tomat", "kuningcat", "biru")[i], 0, 1.2, 4.6, 2.6, 2.4, .3)
        for k in range(8):
            g.gumpal(WARNA[k], -.75 + (k % 4) * .5, .6 + (k // 4) * .9, 2.75 + .5 * (k % 3), .34, 1, 0, 8)
        g.selesai()
    hias((26, -20.4, 1.2, 0), (-26, -20.8, 1.1, 1)), keset("本", "biru", 6), lampu((-18, 0, 18), 6800, (1, .88, .7))


# ---------------------------------------------------------------- maid cafe
def maid():
    mulai(54, "kayu", "sakura", "magenta", 10, 4.5)
    d = dinding()
    d.kotak("magenta", -9, -.2, 8, 24, .3, 1.7), d.tulis("メイドカフェ シロセ", -9, -.42, 8.85, 1.15, "nasi")
    for a in (-24, *np.arange(4, 10, 3), 25):   # pita jantung, tidak menutupi tirai panggung dan papan menu
        for s in (-.38, .38):
            d.gumpal("tomat", a + s, -.3, 7.2, .5, 1, 0, 10)
        d.mesh("tomat", [(a - .84, -.5, 7.05), (a + .84, -.5, 7.05), (a, -.5, 6)], [(0, 2, 1)])
    d.kotak("papantulis", 17, -.15, 3.6, 12, .2, 4.6), d.tulis("本日のメニュー", 17, -.3, 7.6, .8, "kuningcat", tebal=.01)
    for i, t_ in enumerate(("オムライス 1200円", "パフェ 980円", "いちごミルク 680円")):
        d.tulis(t_, 17, -.3, 6.5 - i, .72, ("nasi", "sakura", "langit")[i], tebal=.01)
    d.selesai()
    g = R(-16, 9.4, 18, 7)   # panggung kecil
    g.kotak("kayumuda", 0, 3.5, 0, 18, 7, 1), g.kotak("magenta", 0, -.05, .1, 18, .12, .8)
    for i in range(12):
        g.gumpal("terang", -8.4 + i * 1.53, -.15, .5, .2, 1, 0, 8), g.kotak(kain("#e2558c" if i % 2 else "#c93f78"), -8.4 + i * 1.53, 6.6, 1, 1.55, .5, 6.4)
    g.tiang("logam", 0, 2.6, 1, .5, .12, n=16), g.tiang("logam", 0, 2.6, 1, .07, 3.4), g.gumpal("karet", 0, 2.5, 4.5, .28, 1.2, 0, 10)
    for a in (-7, 7):
        g.kotak("karet", a, 3, 1, 2, 1.8, 3.2), g.tabung("abu", [(a, 2.05, 2), (a, 2.1, 2)], .7, 18), g.tabung("abu", [(a, 2.05, 3.4), (a, 2.1, 3.4)], .45, 16)
    g.selesai()
    g = R(14, 5.6, 20, 3.4)   # bar
    g.kotak("nasi", 0, 1.7, 0, 20, 3.4, 3.4), g.kotak("sakura", 0, 1.7, 3.4, 20.4, 3.8, .26)
    for a in np.arange(-9, 9.5, 2):
        g.gumpal("tomat", a, -.05, 1.9, .36, 1, 0, 8), g.kotak("magenta", a + 1, -.05, .3, .1, .1, 2.9)
    for i in range(4):
        a = -7.6 + i * 2.8   # parfait
        g.tiang("kacabening", a, 1.4, 3.66, .3, 1.2, .55, 16), g.gumpal("sakura", a, 1.4, 4.5, .45, 1, .05, 10), g.gumpal("nasi", a, 1.4, 5, .42, 1, .05, 10), g.gumpal("tomat", a, 1.4, 5.5, .18, 1, 0, 8)
    g.kotak("karet", 6.4, 2, 3.66, 2, 1.6, .5), g.kotak("layar", 6.4, 2.2, 4.2, 1.8, .1, 1.3), g.tiang("nasi", 3.6, 1.6, 3.66, .7, .9, .5, 16)
    g.selesai()
    for x, y in ((-17, -2), (-3, -1), (-13, -13), (3, -13), (17, -4), (18, -15)):
        meja_bulat(x, y, "nasi", isi=(("kopi", 1, .5),))
        g = R(x, y - .02, .1, .1, "hias")   # omurice bertulisan saus
        g.tiang("nasi", -.7, 1.7, 3.2, 1.05, .1, n=20), g.gumpal("kuningcat", -.7, 1.7, 3.4, .8, .5, 0, 14), g.tabung("tomat", [(-1.1, 1.3, 3.76), (-.7, 1.6, 3.84), (-.3, 1.3, 3.76)], .07, 6)
        g.selesai()
    karpet(0, -7, 12, 4.6, "#d94f86", "#ffd9e6"), hias((-24.6, 4, 1.2, 2), (24.6, 12.6, 1.2, 2), (-24, -20.4, 1.3, 2), (24.6, -20.6, 1.2, 2))
    keset("お帰りなさいませ", "magenta", 8.8), lampu((-16, 0, 16), 5600, (1, .82, .78), 9.4)


# ---------------------------------------------------------------- department store
def manekin(g, x, y, z, m, m2):
    g.tiang("nasi", x, y, z, .9, .18, n=20), g.tabung(m2, [(x, y, z + .2), (x, y, z + 2.6)], [.62, .5], 14), g.tabung(m, [(x, y, z + 2.5), (x, y, z + 3.4), (x, y, z + 4.3), (x, y, z + 4.6)], [.52, .6, .66, .25], 16), g.tiang("krem", x, y, z + 4.5, .16, .4), g.gumpal("krem", x, y, z + 5.3, .44, 1.2, 0, 12)
    for s in (-1, 1):
        g.tabung(m, [(x + s * .6, y, z + 4.2), (x + s * .95, y - .1, z + 3.2), (x + s * .7, y - .5, z + 2.5)], .17, 8)


def depato():
    mulai(66, "ubin", "krem", "emas", 11, 5.5)
    d = dinding()
    d.kotak("kayutua", 0, -.2, 8.6, 34, .3, 1.7), d.tulis("SHIROSE 百貨店", 0, -.42, 9.45, 1.4, "emas")
    for a, t_ in ((-26, "化粧品"), (26, "婦人服")):
        gantung(d, t_, a, 7, 10, "magenta")
    d.selesai()
    g = R(0, 7, 13, 10, "solid")   # eskalator
    for s in (-1, 1):
        a = s * 3.4
        for k in range(13):
            g.kotak("logam", a, .4 + k * .74, 0, 4, .74, .3 + k * .52), g.kotak("kuningcat", a, .06 + k * .74, .3 + k * .52, 3.8, .08, .04)
        for q in (-2.2, 2.2):
            g.mesh("kacabening", [(a + q, 0, .5), (a + q, 9.6, 6.6), (a + q, 9.6, 8.8), (a + q, 0, 2.7)], [(0, 1, 2, 3)]), g.tabung("karet", [(a + q, -.4, 1), (a + q, 0, 2.8), (a + q, 9.6, 8.9)], .2, 8)
        g.tulis(("上り", "下り")[s > 0], a, -.1, 1.2, .8, "tomat")
    g.selesai()
    for x, y, m in ((-24, 7.4, "sakura"), (-24, -2, "fuji")):   # konter kosmetik
        g = R(x, y, 15, 3.6)
        g.kotak("nasi", 0, 1.8, 0, 15, 3.6, 3.2), g.kotak("emas", 0, -.03, .2, 15, .1, .2), g.kotak("emas", 0, -.03, 2.8, 15, .1, .2), g.kotak("kacabening", 0, 1.8, 3.2, 15, 3.6, .8), g.kotak(m, 0, 3, 3.2, 15, .3, 2.4)
        for i in range(14):
            a = -6.6 + i * 1.02
            g.tiang(WARNA[i % 8], a, 1.2, 4, .2, .7, n=10), g.tiang("emas", a, 1.2, 4.7, .13, .3, n=8)
        for a in (-5, 0, 5):
            g.tabung("emas", [(a + math.cos(t) * .8, 2.6, 5 + math.sin(t) * .8) for t in np.linspace(0, 6.3, 21)], .08, 6), g.tabung("langit", [(a, 2.6, 5), (a, 2.7, 5)], .75, 20)
        g.tulis("コスメ", 0, -.12, 1.6, 1, "magenta")
        g.selesai()
        kursi(x, y - 2.4, m, 3, 4.4)
    g = R(24, 9, 16, 5)   # panggung manekin
    g.kotak("nasi", 0, 2.5, 0, 16, 5, .7), g.kotak("emas", 0, -.03, .2, 16, .1, .2)
    for i, (m, m2) in enumerate((("tomat", "biru"), ("hijautoko", "nasi"), ("kuningcat", "magenta"), ("fuji", "karet"))):
        manekin(g, -5.7 + i * 3.8, 2.4, .7, m, m2)
    g.selesai()
    for x, y in ((18, -1), (29, -1), (18, -10), (29, -10)):   # gantungan baju
        g = R(x, y, 8, 2.6)
        for a in (-3.8, 3.8):
            g.kotak("emas", a, 1.3, 0, .2, 2.4, .2), g.tiang("emas", a, 1.3, 0, .12, 4.6)
        g.tabung("emas", [(-3.8, 1.3, 4.6), (3.8, 1.3, 4.6)], .1, 8)
        for i in range(10):
            a, m = -3.3 + i * .73, WARNA[(i + int(x)) % 9]
            g.mesh(m, [(a, -.1, 4), (a, 1.3, 4.5), (a, 2.7, 4), (a, 2.2, 1.3), (a, .4, 1.3), (a + .34, -.1, 4), (a + .34, 1.3, 4.5), (a + .34, 2.7, 4), (a + .34, 2.2, 1.3), (a + .34, .4, 1.3)], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (0, 4, 9, 5), (0, 5, 6, 1), (1, 6, 7, 2), (4, 3, 8, 9)])
        g.selesai()
    for x, y in ((-6.6, -5), (6.6, -5)):   # meja tas
        g = R(x, y, 7, 3.6)
        g.kotak("nasi", 0, 1.8, 0, 6.6, 3.2, 2.4), g.kotak("kayutua", 0, 1.8, 2.4, 7, 3.6, .25)
        for i in range(3):
            a, m = -2.2 + i * 2.2, ("kayutua", "tomat", "biru")[i]
            g.kotak(m, a, 1.7, 2.65, 1.6, .8, 1.2), g.kotak("emas", a, 1.27, 3.3, .3, .06, .3), g.tabung(m, [(a - .5, 1.7, 3.8), (a - .3, 1.7, 4.6), (a + .3, 1.7, 4.6), (a + .5, 1.7, 3.8)], .08, 6)
        g.selesai()
    kasir(-22, -14, 14, "kayutua", "お会計", 2)
    hias((-31, 13.4, 1.4, 0), (31, -20.4, 1.4, 0), (-31, -20.4, 1.4, 2), (12, -20.6, 1, 2)), karpet(0, -14.6, 14, 6, "#8c2f3f", "#e3c27a")
    keset("いらっしゃいませ", "kayutua", 10), lampu((-24, 0, 24), 8600, (1, .9, .74))


# ---------------------------------------------------------------- lobi bioskop
def bioskop():
    mulai(60, "kayu", "biru", "karet", 10.5, 5)
    d = dinding()
    d.kotak("karet", 0, -.2, 8, 30, .3, 2), d.tulis("シネマ シロセ", 0, -.42, 9, 1.5, "neon3")
    for i, (a, m, t_, u) in enumerate(((-25, "tomat", "怪獣", "neon3"), (-19, "fuji", "桜の恋", "nasi"), (-13, "hijautoko", "忍者", "neon3"), (13, "jingga", "宇宙", "nasi"), (19, "magenta", "幽霊", "neon2"), (25, "biru", "列車", "neon3"))):   # poster
        d.kotak("strip", a, -.05, 3.3, 4.9, .1, 5.7), d.kotak(m, a, -.14, 3.5, 4.5, .1, 5.3), d.tulis(t_, a, -.24, 7.9, 1.05 if len(t_) < 3 else .95, u, tebal=.01), d.gumpal(("hijautoko", "sakura", "karet", "kuningcat", "nasi", "abu")[i], a, -.3, 5.6, 1.1, 1.1, .1, 9), d.kotak("nasi", a, -.24, 3.8, 3.4, .04, .35)
    d.selesai()
    for i, a in enumerate((-4.6, 4.6)):   # pintu studio
        g = R(a, 15.8, 7, 1, "solid")
        g.kotak("karet", 0, .5, 0, 7, .6, 6.6)
        for s in (-1.6, 1.6):
            g.kotak(kain("#8e2336"), s, .1, .1, 3, .2, 6.2), g.tiang("emas", s * .3, -.1, 2.6, .1, 1)
        g.kotak("neon3", 0, 0, 6.7, 3, .2, 1), g.tulis(f"スクリーン{i + 1}", 0, -.14, 7.2, .5, "hitam", tebal=.01)
        g.selesai()
    g = R(17, 3.4, 22, 3.8)   # konter popcorn
    g.kotak("tomat", 0, 1.9, 0, 22, 3.8, 3.4), g.kotak("nasi", 0, 1.9, 3.4, 22.4, 4.2, .26)
    for k in range(11):
        g.kotak("nasi", -10 + k * 2, -.04, .2, 1, .1, 3)
    g.kotak("tomat", -6, 2.2, 3.66, 4.4, 2.8, .5), g.kotak("kacabening", -6, 2.2, 4.1, 4.2, 2.6, 3), g.kotak("tomat", -6, 2.2, 7.1, 4.6, 3, .7), g.tulis("ポップコーン", -6, .6, 7.45, .6, "kuningcat")
    for k in range(46):
        g.gumpal("krem" if k % 3 else "kuningcat", -6 + rng.uniform(-1.8, 1.8), 2.2 + rng.uniform(-1, 1), 4.3 + rng.uniform(0, 1.3), .24, .9, .2, 5)
    for k in range(4):   # kotak popcorn dan minuman
        a = -.6 + k * 1.5
        g.tiang("tomat" if k % 2 else "nasi", a, 1.2, 3.66, .42, 1.2, .6, 12)
        for q in range(5):
            g.gumpal("krem", a + math.cos(q * 1.3) * .3, 1.2 + math.sin(q * 1.3) * .3, 4.95, .22, .9, .2, 5)
    for k in range(4):
        g.tiang(("biru", "nasi")[k % 2], 6 + k * 1.1, 1.3, 3.66, .3, 1.2, .4, 12), g.tabung("tomat", [(6 + k * 1.1, 1.3, 4.8), (6.15 + k * 1.1, 1.3, 5.6)], .05, 5)
    g.tulis("売店", 0, -.2, 2.1, 1.2, "biru")
    g.selesai()
    for x in (-26, -21.6, -17.2, -12.8):
        mesin(x, 4, "karet", "チケット", 3.6, 6.2, "neon2")
    for x, y in ((-20, -8), (-6, -9), (8, -9.6)):   # sofa bulat
        g = R(x, y, 6.4, 5.6)
        g.tiang(kain("#a8293f"), 0, 2.8, .3, 3, 1.4, n=30), g.tiang(kain("#7f1c30"), 0, 2.8, 1.7, 1.2, 1.7, n=24), g.tiang("emas", 0, 2.8, 0, 2.7, .3, n=30)
        tanam(g, 0, 2.8, .7, 0)
        g.selesai()
    rak(20.6, -13, 14, ("kotak", "kotak", "kotak"), "グッズ", "magenta", .76)
    karpet(-1, -1.4, 15, 5, "#8e2336", "#d9a441"), hias((-28, -20.6, 1.3, 1), (28, -20.8, 1.2, 0)), tempat_sampah(27.6, 13), keset("ようこそ", "tomat", 8)
    lampu((-20, 0, 20), 5800, (1, .78, .6))


# ---------------------------------------------------------------- oleh-oleh & senbei
def oleholeh():
    mulai(54, "kayu", "krem", "tomat", 9.8, 4.5)
    d = dinding()
    d.kotak("kayutua", 0, -.2, 8, 26, .3, 1.7), d.tulis("おみやげ・せんべい", 0, -.42, 8.85, 1.25, "nasi")
    for i, a in enumerate(np.arange(-24, 25, 6)):   # kipas & topeng
        if abs(a) > 1:
            n, m = 9, ("tomat", "biru", "hijautoko", "fuji")[i % 4]
            d.mesh(m, [(a, -.2, 4.4)] + [(a + math.cos(t) * 1.7, -.2, 4.4 + math.sin(t) * 1.7) for t in np.linspace(.2, 2.94, n)], [(0, k + 1, k + 2) for k in range(n - 1)]), d.gumpal("nasi", a, -.3, 5.4, .4, .9, 0, 10)
    pigura(d, 0, -.1, 4, 5.4, 3.4, "torii")
    d.selesai()
    for x, isi, t_, m in ((-17.4, ("kotak", "kotak", "kotak"), "東京ばなな味", "kuningcat"), (0, ("kotak", "es", "kotak"), "抹茶のお菓子", "hijautoko"), (17.4, ("kantong", "kantong", "kotak"), "せんべい", "tomat")):
        rak(x, 12, 15, isi, t_, m, .92)
    g = R(-17, -.4, 14, 4.6)   # panggangan senbei
    g.kotak("kayutua", 0, 2.3, 0, 14, 4.6, 3), g.kotak("logam", 0, 2.3, 3, 13, 3.8, .3), g.kotak("apioni", 0, 2.3, 3.1, 12.4, 3.2, .22)
    for i in range(9):
        g.tabung("besi", [(-6 + i * 1.5, .6, 3.5), (-6 + i * 1.5, 4, 3.5)], .05, 5)
    for i in range(16):
        g.tiang(("jingga", "kayumuda")[i % 2], -5.4 + (i % 8) * 1.55, 1.4 + (i // 8) * 1.7, 3.56, .62, .14, n=18), g.kotak("karet", -5.4 + (i % 8) * 1.55, 1.4 + (i // 8) * 1.7, 3.7, .4, .5, .04)
    g.tulis("手焼き 1枚 150円", 0, -.1, 1.7, .95, "nasi")
    g.selesai()
    for x, y in ((0, -1), (0, -11.4), (-16, -12)):   # meja pajang oleh-oleh
        g = R(x, y, 9.6, 4.4)
        g.kotak("kayumuda", 0, 2.2, 0, 9.2, 4, 2.3), g.kotak(kain("#b8323a"), 0, 2.2, 2.3, 9.8, 4.5, .15), g.kotak(kain("#b8323a"), 0, -.02, 1.5, 9.8, .1, .9)
        for i in range(5):
            a = -3.8 + i * 1.9
            g.gumpal("tomat", a, 1, 3.15, .68, 1, 0, 14), g.gumpal("nasi", a, .55, 3.25, .4, .9, 0, 10)   # daruma
            for s in (-.16, .16):
                g.gumpal("karet", a + s, .2, 3.35, .08, 1, 0, 6)
            g.gumpal("nasi", a, 3, 3, .55, 1, 0, 10), g.gumpal("nasi", a, 2.9, 3.75, .42, 1, 0, 10), g.kotak("tomat", a, 2.6, 3.4, .6, .5, .12), g.tabung("nasi", [(a + .4, 2.8, 3.3), (a + .6, 2.6, 4.2)], .14, 8)   # kucing keberuntungan
        g.selesai()
    kasir(17, -1, 14, "tomat", "レジ・免税", 1)
    g = R(16, -13.6, 11, 3)   # gantungan kunci
    for a in (-4, 0, 4):
        g.tiang("logam", a, 1.4, 0, 1.2, .2, n=20), g.tiang("logam", a, 1.4, .2, .14, 5)
        for z in (1.6, 2.8, 4):
            g.tiang("logam", a, 1.4, z + .8, 1.15, .06, n=20)
            for k in range(9):
                t = k * .7
                g.kotak(WARNA[(k + int(z)) % 9], a + math.cos(t) * 1.15, 1.4 + math.sin(t) * 1.15, z, .34, .2, .62)
    g.selesai()
    for a in (-18, -9, 9, 18):
        g = R(a, -5.4, .1, .1, "hias")
        g.gumpal("lampion", 0, 0, 8.4, .9, 1.15, 0, 14), g.tiang("karet", 0, 0, 9.3, .32, .2, n=12), g.tiang("karet", 0, 0, 7.2, .32, .2, n=12)
        g.selesai()
    hias((-24.4, -20.6, 1.1, 1), (24.4, -20.6, 1.1, 2)), keset("いらっしゃいませ", "tomat", 8.8), lampu((-16, 0, 16), 5400, (1, .8, .54), 9.4)


# ---------------------------------------------------------------- dek pandang Tokyo Tower
def dek():
    mulai(64, "ubin", "putih", "tomat", 11, 5)
    bahan("aspal", "#77757c", .9, .05)   # jalan jauh di bawah lantai kaca
    d = dinding()
    d.kotak("langit", 0, -.1, 1.2, 62, .1, 8.6)
    for lap, (m, s) in enumerate((("langit2", 1), ("kota1", .75), ("kota2", .5))):   # garis langit kota berlapis
        bahan(m, ("#1a2450", "#26336b", "#33427d")[lap] if rakit.MALAM else ("#8fbfe3", "#7aa6cf", "#6b8fbb")[lap], .8, .04)
        for k in range(44):
            h = (1.4 + 3.4 * ((k * (37 + lap * 11)) % 17) / 17) * s + .4
            d.kotak(m, -30.6 + k * 1.42, -.14 - lap * .05, 1.2, 1.36, .05, h)
            for z in np.arange(1.7, 1.2 + h - .3, .5):
                if (k * 7 + int(z * 10)) % 3 == 0:
                    d.kotak("strip", -30.9 + k * 1.42 + .5 * ((k + int(z * 2)) % 2), -.18 - lap * .05, z, .26, .03, .2)
    d.mesh("nasi", [(14, -.13, 4.6), (28, -.13, 4.6), (22.6, -.13, 7.6), (20, -.13, 7.6)], [(0, 1, 2, 3)]), d.mesh("biru", [(11, -.125, 3), (30, -.125, 3), (28, -.125, 5.2), (14, -.125, 5.2)], [(0, 1, 2, 3)])
    d.kotak("kota1", -18, -.35, 1.2, .5, .1, 7), d.tiang("kota1", -18, -.4, 4.6, .9, .4, n=16), d.tiang("kota1", -18, -.4, 6, .7, .4, n=16)
    for a in np.arange(-31, 32, 7.75):   # rangka jendela miring
        d.kotak("nasi", a, -.5, .8, .5, .5, 9.6)
    d.kotak("nasi", 0, -.5, .8, 63, .6, .5), d.kotak("nasi", 0, -.5, 5.4, 63, .4, .3), d.kotak("tomat", 0, -.6, 9.8, 63, .7, .9), d.tulis("メインデッキ  150m", 0, -1, 10.25, .8, "nasi")
    d.selesai()
    g = R(0, 13.6, 60, .8)   # pagar
    for z in (1.6, 2.8):
        g.tabung("logam", [(-30, .4, z), (30, .4, z)], .14, 8)
    for a in np.arange(-30, 31, 5):
        g.tiang("logam", a, .4, 0, .12, 2.8)
    g.selesai()
    for x in (-24, -12, 12, 24):   # teropong koin
        g = R(x, 9.4, 2.4, 2.4)
        g.tiang("biru", 0, 1.2, 0, .8, .3, n=20), g.tiang("biru", 0, 1.2, .3, .3, 3, n=14), g.kotak("logam", 0, 1.2, 3.3, 1.5, 1.4, 1.1)
        for s in (-.4, .4):
            g.tabung("karet", [(s, .1, 3.9), (s, 2.6, 3.9)], .34, 16)
        g.kotak("kuningcat", 0, .45, 3.35, .6, .1, .35)
        g.selesai()
    g = rakit.G(*P(0, 0), 0, r.K, "lantai")   # lantai kaca: jalan di bawah kelihatan
    g.kotak("tomat", -15, -8, 0, 13, 9, .08), g.kotak("logam", -15, -8, .04, 12, 8, .08), g.kotak("kacakota", -15, -8, .08, 11.4, 7.4, .08), g.kotak("aspal", -15, -8, .17, 3, 7.4, .01), g.kotak("nasi", -15, -8, .18, .16, 7.2, .01)
    for k, (x, y) in enumerate(((-19, -10), (-19, -6), (-11, -10), (-11, -6), (-18.4, -8))):
        g.kotak(("abu", "krem", "tomat", "abu", "hijautoko")[k], x, y, .17, 2, 1.8, .02)
    for k in range(4):
        g.kotak(("kuningcat", "nasi", "tomat", "biru")[k], -15.6 + (k % 2) * 1.2, -10.8 + k * 1.7, .19, .5, .9, .02)
    g.kotak("kacabening", -15, -8, .24, 11.4, 7.4, .05)
    for x in (-18.8, -15, -11.2):
        g.kotak("logam", x, -8, .3, .18, 7.4, .04)
    g.kotak("logam", -15, -8, .3, 11.4, .18, .04), g.tulis("ガラスの床", -15, -13.4, .1, 1, "tomat", 0)
    g.selesai()
    g = R(15, -9, 8, 8)   # maket menara
    g.kotak("nasi", 0, 4, 0, 8, 8, 1.6), g.kotak("tomat", 0, -.03, .4, 8, .1, .5), g.tulis("東京タワー 333m", 0, -.1, 1.2, .7, "hitam")
    for k in range(7):
        z, a = 1.6 + k * 1.15, 2.6 * (1 - k / 7) ** 1.7 + .16
        b = 2.6 * (1 - (k + 1) / 7) ** 1.7 + .16
        m = "tomat" if k % 2 == 0 else "nasi"
        for s in (-1, 1):
            for q in (-1, 1):
                g.tabung(m, [(s * a, 4 + q * a, z), (s * b, 4 + q * b, z + 1.15)], .13, 6)
            g.tabung(m, [(-a, 4 + s * a, z), (b, 4 + s * b, z + 1.15)], .06, 5), g.tabung(m, [(a, 4 + s * a, z), (-b, 4 + s * b, z + 1.15)], .06, 5)
        g.kotak(m, 0, 4, z, a * 2 + .2, a * 2 + .2, .1)
    g.kotak("nasi", 0, 4, 4.6, 2.4, 2.4, .7), g.kotak("nasi", 0, 4, 7.5, 1, 1, .5), g.tiang("nasi", 0, 4, 9.6, .08, 1.6)
    g.selesai()
    kasir(24, 0, 10, "tomat", "記念メダル", 1), rak(27, -17, 8, ("kotak", "kotak", "kantong"), "おみやげ", "tomat", .72)
    bangku(-22, -19, 5, "tomat", "nasi"), hias((-30, -13, 1.2, 0), (7, -20.6, 1, 1)), keset("ようこそ", "tomat", 9), lampu((-22, 0, 22), 7600, (1, .94, .86))


# ---------------------------------------------------------------- aula utama kuil
def aulakuil():
    mulai(56, "kayu", "tomat", "kayutua", 10.6, 5)
    d = dinding()
    d.kotak("emas", 0, -.15, .5, 26, .2, 9)
    for a in np.arange(-12, 12.5, 2):
        d.kotak("kayutua", a, -.3, .5, .2, .15, 9)
    for s in (-1, 1):
        for k in range(5):
            d.kotak(kain("#5b2a86" if k % 2 else "#e9dcf7"), s * (15 + k * 2.4), -.3 - .1 * (k % 2), 4, 2.4, .2, 5.4)
        kota.cakram(d, "emas", s * 19.8, -.6, 6.8, 1.2, .1, 24)
    d.selesai()
    g = R(0, 9.4, 26, 7, "solid")   # altar
    g.kotak("kayutua", 0, 3.5, 0, 26, 7, 1.4), g.kotak("tomat", 0, 4.2, 1.4, 21, 5.6, 1), g.kotak("emas", 0, .02, 1, 26, .1, .3), g.kotak("emas", 0, 1.4, 2.1, 21, .1, .3)
    for s in (-1, 1):   # tiang altar
        g.tiang("emas", s * 5.6, 4, 2.4, .42, 6, n=18), g.kotak("tomat", s * 5.6, 4, 7.6, 1.3, 1.3, .7)
    g.kotak("tomat", 0, 4, 8.2, 13.6, 2.4, .7), g.kotak("emas", 0, 2.7, 8.3, 13.6, .1, .4)
    g.tiang("emas", 0, 4.6, 2.4, 1.6, .7, 1.2, 24), g.tiang("sakura", 0, 4.6, 3.1, 1.5, .4, 1.1, 14), g.gumpal("emas", 0, 4.6, 4.4, 1.05, 1.1, 0, 18), g.gumpal("emas", 0, 4.6, 5.9, .58, 1.1, 0, 16), g.tabung("emas", [(math.cos(t) * 1.7, 5.3, 5.2 + math.sin(t) * 1.9) for t in np.linspace(0, 6.3, 29)], .12, 6)   # patung bercahaya
    for s in (-1, 1):
        g.tiang("emas", s * 2.9, 2.6, 2.4, .5, .3, .36, 14), g.tiang("nasi", s * 2.9, 2.6, 2.7, .14, 1.4, n=8), g.gumpal("terang", s * 2.9, 2.6, 4.25, .18, 1.6, 0, 8)
        g.tiang("emas", s * 8.4, 3, 2.4, .5, 1.2, .8, 16)
        for k in range(7):
            g.gumpal(("sakura", "nasi", "kuningcat")[k % 3], s * 8.4 + math.cos(k) * .7, 3 + math.sin(k) * .5, 4.6 + .3 * (k % 3), .42, .9, .15, 7)
        g.kotak("kayumuda", s * 11, 2, 1.4, 2.4, 2, .8)
        for k in range(3):
            g.gumpal(("jingga", "tomat", "jingga")[k], s * 11 - .6 + k * .6, 2, 2.6, .42, .95, 0, 10)
    g.selesai()
    g = R(0, 1.6, 12, 3.4)   # kotak persembahan
    g.kotak("kayutua", 0, 1.7, 0, 12, 3.4, 2.7)
    for k in range(9):
        g.kotak("kayumuda", 0, .3 + k * .35, 2.7, 11.6, .16, .22)
    g.tulis("賽銭", 0, -.1, 1.4, 1.5, "emas")
    g.selesai()
    for s in (-1, 1):
        g = R(s * 15.4, -1, 3, 2.6)   # lentera besar
        g.tiang("kayutua", 0, 1.3, 0, 1.1, .4, n=18), g.tiang("kayutua", 0, 1.3, .4, .2, 2.4), g.gumpal("lampion", 0, 1.3, 4.6, 1.5, 1.2, 0, 18), g.tiang("karet", 0, 1.3, 2.7, .7, .3, n=16), g.tiang("karet", 0, 1.3, 6.3, .7, .3, n=16), g.tulis("志", 0, -.28, 4.6, 1.2, "hitam", tebal=.01)
        g.selesai()
    g = R(-20.4, -10, 9, 3.2)   # loker ramalan omikuji
    g.kotak("kayutua", 0, 1.6, 0, 9, 3, 5)
    for a in range(8):
        for z in range(5):
            g.kotak("kayumuda", -3.85 + a * 1.1, 0, .4 + z * .88, 1, .1, .78), g.gumpal("emas", -3.85 + a * 1.1, -.12, .8 + z * .88, .09, 1, 0, 6)
    g.tabung("logam", [(-1.6, 1.4, 5), (-1.6, 1.4, 6.4)], .5, 6), papan_nama(g, "おみくじ 百円", 1.6, .6, 5.2, 5.4, "tomat")
    g.selesai()
    g = R(20.4, -10, 9, 3)   # loket jimat
    g.kotak("kayumuda", 0, 1.5, 0, 9, 3, 3), g.kotak(kain("#b8323a"), 0, 1.5, 3, 9.2, 3.2, .12)
    for k in range(12):
        a, q = -3.6 + (k % 6) * 1.45, .8 + (k // 6) * 1.2
        g.kotak(("tomat", "fuji", "hijautoko", "kuningcat", "sakura", "biru")[k % 6], a, q, 3.14, .7, .3, 1), g.gumpal("nasi", a, q, 4.2, .16, 1, 0, 8), g.kotak("emas", a, q - .17, 3.4, .22, .03, .5)
    g.tulis("お守り", 0, -.12, 1.8, 1.2, "tomat")
    g.selesai()
    g = rakit.G(*P(0, 0), 0, r.K, "lantai")   # tatami dan bantal duduk
    for i in range(6):
        for j in range(2):
            a, q = -13.5 + i * 5.4, -12.4 + j * 4.4
            g.kotak("tatami", a, q, 0, 5.3, 4.3, .1)
            for s in (-2.6, 2.6):
                g.kotak("hijautoko", a + s, q, .06, .16, 4.3, .06)
    for a in (-10, -5, 5, 10):
        g.kotak(kain("#6a3fa0"), a, -10.4, .1, 2.6, 2.4, .35)
    g.selesai()
    for s in (-1, 1):
        for y in (-18, 8.6):
            g = R(s * 25.4, y, 1.8, 1.8)
            g.tiang("tomat", 0, .9, 0, .8, 8.6, n=22), g.tiang("emas", 0, .9, .1, .9, .5, n=22), g.tiang("emas", 0, .9, 7.6, .9, .4, n=22)
            g.selesai()
    keset("合掌", "kayutua", 7), lampu((-17, 0, 17), 5200, (1, .74, .44))


# ---------------------------------------------------------------- pos polisi
def koban():
    mulai(46, "ubin", "putih", "biru", 9.6, 4)
    d = dinding()
    d.kotak("biru", -6, -.2, 7.6, 14, .3, 1.7), d.tulis("交番 KOBAN", -6, -.42, 8.45, 1.2, "nasi"), kota.cakram(d, "emas", -15.4, -.3, 8.4, .9, .1, 24)
    d.kotak("kayutua", 9, -.05, 3.4, 18, .2, 5.4), d.kotak("krem", 9, -.18, 3.6, 17.4, .1, 5)   # peta wilayah
    for q in (4.6, 6, 7.4):
        d.kotak("nasi", 9, -.26, q, 17.2, .05, .3)
    for a in (3, 7.4, 12, 15.6):
        d.kotak("nasi", a, -.26, 3.7, .3, .05, 4.8)
    d.kotak("airjernih", 5.2, -.25, 4.9, 3, .05, 1), d.kotak("daun", 13.8, -.25, 6.3, 2.4, .05, 1), d.gumpal("tomat", 9.6, -.35, 6, .3, 1, 0, 8), d.tulis("現在地", 9.6, -.34, 6.7, .5, "tomat", tebal=.01)
    for i in range(3):   # poster dicari & peringatan
        a = -19.4 + i * 3.6
        d.kotak(("kuningcat", "nasi", "langit")[i], a, -.12, 3.8, 3, .08, 3), d.tulis(("注意", "落し物", "110番")[i], a, -.2, 6.2, .8, "tomat", tebal=.01), d.gumpal("salem", a, -.2, 5, .5, 1, 0, 10)
    d.selesai()
    g = R(-6, 3.4, 18, 4)   # meja petugas
    g.kotak("logam", 0, 2, 0, 18, 4, 3), g.kotak("kayumuda", 0, 2, 3, 18.4, 4.2, .25), g.kotak("biru", 0, -.05, 1, 18, .1, .7), g.tulis("ご案内", 0, -.14, 2.2, .9, "biru")
    g.kotak("karet", -5, 2.6, 3.25, 3, .2, 2), g.kotak("layar", -5, 2.46, 3.4, 2.7, .06, 1.7), g.kotak("karet", -5, 1.2, 3.26, 2.6, .9, .1), g.kotak("karet", 1, 1.8, 3.25, 1.5, 1.1, .5), g.tabung("karet", [(.3, 1.8, 3.9), (1.7, 1.8, 3.9)], .18, 8), g.kotak("nasi", 5, 1.6, 3.25, 2.4, 1.6, .08), g.tabung("biru", [(5, 1.2, 3.4), (6, 1.8, 3.4)], .06, 5), g.kotak("nasi", 7.6, 2.4, 3.25, 1.6, 1.2, 1)
    g.selesai()
    for x in (-10, -4):
        g = R(x, -1.4, 2.2, 2.2)
        g.kotak("biru", 0, 1.1, 1.5, 2.1, 2, .3), g.kotak("biru", 0, .2, 1.8, 2.1, .25, 1.9)
        for p in (-.85, .85):
            for q in (.25, 1.95):
                g.kotak("logam", p, q, 0, .16, .16, 1.5)
        g.selesai()
    g = R(14, 5.6, 14, 3.2)   # rak barang hilang
    g.kotak("logam", 0, 2.8, 0, 14, .2, 6)
    for z in (0, 2, 4):
        g.kotak("logam", 0, 1.6, z, 14, 2.8, .16)
    for i in range(5):
        g.kotak(WARNA[i], -5.6 + i * 2.8, 1.4, .16, 2, 1.4, 1.2), r.tas(g, -5.6 + i * 2.8, 1.4, 2.16, WARNA[(i * 3) % 8], .7)
        if i % 2:
            g.tabung(WARNA[i + 2], [(-6 + i * 2.8, 1.2, 4.4), (-4.6 + i * 2.8, 1.2, 4.6)], .22, 8)
        else:
            g.gumpal("kayutua", -5.6 + i * 2.8, 1.2, 4.5, .55, .7, 0, 12)
    papan_nama(g, "落し物", 0, .2, 5.6, 6, "jingga")
    g.selesai()
    kota.sepeda(*P(16, -12), "nasi"), bangku(-12, -14.4, 5, "biru", "langit")
    g = R(6.4, -14, 3, 1.4)
    g.kotak("kuningcat", 0, .6, 0, 2.8, .3, 3.6), g.tulis("止まれ", 0, .4, 2.4, .8, "tomat")
    g.selesai()
    hias((-20.4, 11.6, 1.2, 1), (20, -20.6, 1.2, 0)), keset("安全第一", "biru", 7.6), lampu((-14, 0, 14), 6600, (1, .97, .92), 9.4)


# ---------------------------------------------------------------- pemandian umum (sento): kiri laki-laki, kanan perempuan
def noren(x, y, w, teks, m, n=3, z=8.4, h=2.2):
    """tirai kain bertiang; teks di tengah"""
    g = R(x, y, w + .6, .6)
    for s in (-1, 1):
        g.kotak("kayutua", s * w / 2, .3, 0, .35, .35, z + .3)
    g.kotak("kayutua", 0, .3, z, w + .6, .4, .35)
    for k in range(n):
        g.kotak(kain(m), (k - (n - 1) / 2) * w / n, .1, z - h, w / n - .12, .1, h)
    g.tulis(teks, 0, -.02, z - h * .45, min(1.5, h * .6), "nasi", tebal=.02)
    g.selesai()


def ember(g, x, y, z, m="kuningcat", s=1):
    g.tiang(m, x, y, z, .5 * s, .7 * s, .62 * s, 16), g.tiang("nasi", x, y, z + .66 * s, .6 * s, .05, n=16)


def sento():
    bahan("ubinbiru", "#b9e0ea", .2, .05), bahan("ubinbiru2", "#9fd0df", .2, .05), bahan("langitmuda", "#d8eff8", .8, .02), bahan("langitlukis", "#a8d8f6", .8, .02)
    mulai(60, "kayu", "krem", "biru", 10, 4.5)
    d = dinding()   # lukisan Gunung Fuji khas sento
    d.kotak("ubinbiru", 0, -.04, 0, 60, .08, 3.6), d.kotak("langitlukis", 0, -.06, 3.6, 59, .1, 5.8), d.kotak("langitmuda", 0, -.08, 3.6, 59, .1, 2.2)
    for a, l, t, m in ((-17, 9, 6.2, "fuji"), (18, 10, 6.4, "fuji")):   # gunung kecil di samping
        d.mesh(m, [(a - l, -.12, 3.6), (a + l, -.12, 3.6), (a, -.12, t)], [(0, 1, 2)])
    d.mesh("biru", [(-18, -.14, 3.6), (18, -.14, 3.6), (2.4, -.14, 9.1), (-2.4, -.14, 9.1)], [(0, 1, 2, 3)])
    salju = [(-2.4, 9.1), (2.4, 9.1), (6, 7.86), (4.6, 7.3), (3.2, 7.85), (1.6, 7.1), (0, 7.75), (-1.5, 7.05), (-3, 7.8), (-4.5, 7.25), (-6, 7.86)]
    d.mesh("nasi", [(a, -.16, z) for a, z in salju], [tuple(range(len(salju)))])
    d.kotak("airjernih", 0, -.18, 3.6, 59, .1, .9)
    for k in range(9):
        d.kotak("nasi", -26 + k * 6.5, -.24, 4 + .25 * (k % 2), 2.6, .04, .1)
    kota.cakram(d, "tomat", -22, -.2, 8.2, 1, .06, 24)
    for a, z in ((-10, 8.4), (-6, 8.7), (11, 8.5), (24, 7.9)):   # awan
        for q in (-1, 0, 1):
            d.gumpal("nasi", a + q * 1.1, -.3, z - abs(q) * .2, .8, .45, .05, 8)
    for s in (-1, 1):   # pinus di tepi danau
        for k in range(3):
            a = s * (24.5 + k * 1.8)
            d.kotak("batang", a, -.3, 3.6, .3, .1, 2.4 + k * .3), d.gumpal("matsu", a, -.4, 5.6 + k * .3, 1.1, .5, .15, 8), d.gumpal("matsu", a - s * .4, -.45, 4.8 + k * .3, 1.3, .45, .15, 8)
    d.selesai()
    g = rakit.G(*P(0, 0), 0, r.K, "lantai")   # ubin biru kamar mandi
    for i, x in enumerate(np.arange(-30, 30, 2)):
        for j, y in enumerate(np.arange(-1, 17, 2)):
            g.kotak(("ubinbiru", "ubinbiru2")[(i + j) % 2], x + 1, y + 1, 0, 1.94, 1.94, .06)
    g.selesai()
    g = R(0, -8.6, .8, 25.5)   # dinding sekat laki-laki | perempuan
    g.kotak("nasi", 0, 12.75, 0, .8, 25.5, 5.4), g.kotak("biru", 0, 12.75, 5.4, 1, 25.7, .3)
    g.selesai()
    g = R(0, -12.4, 5.4, 3.6)   # bandai: meja tinggi penjaga
    g.kotak("kayutua", 0, 1.8, 0, 5.4, 3.6, 4.4), g.kotak("kayumuda", 0, 1.8, 4.4, 5.8, 4, .3), g.kotak("kayumuda", 0, -.04, .6, 4.6, .1, 3.2), g.tulis("番台", 0, -.12, 3.2, .9, "kayutua", tebal=.02)
    g.kotak("nasi", -1.4, 1.2, 4.7, 1.4, 1, .12), g.kotak("karet", 1.4, 1.4, 4.7, 1.2, .9, .6), g.kotak("kayutua", 0, 3.4, 4.4, 5.4, .3, 2.6)
    g.kotak("kayutua", 0, 3.6, 7.3, 7.4, .3, 2), g.kotak("nasi", 0, 3.4, 7.45, 7, .1, 1.7), g.tulis("入浴料  大人 520円", 0, 3.3, 8.6, .55, "hitam", tebal=.01), g.tulis("小学生 200円", 0, 3.3, 7.8, .5, "tomat", tebal=.01)
    g.selesai()
    noren(0, -23.2, 9.4, "ゆ", "#2b3f78", 3, 6.6, 2)
    for x in (-10.5, 10.5):   # rak sepatu bergembok kayu
        g = R(x, -21.6, 7, 2.2)
        g.kotak("kayutua", 0, 1.1, 0, 7, 2.2, 4.8), g.tulis("下駄箱", 0, -.06, 5.25, .6, "kayutua", tebal=.01)
        for a in range(5):
            for z in range(4):
                g.kotak("kayumuda", -2.72 + a * 1.36, -.03, .3 + z * 1.12, 1.26, .1, 1.02), g.kotak("nasi", -2.72 + a * 1.36, -.1, .55 + z * 1.12, .7, .06, .5), g.tulis(str(a + z * 5 + (1 if x < 0 else 21)), -2.72 + a * 1.36, -.14, .8 + z * 1.12, .3, "hitam", tebal=.01)
        g.selesai()
    for s, m, teks in ((-1, "#2b3f78", "男"), (1, "#b8323a", "女")):
        noren(s * 7.2, -11.2, 5, teks, m, 2, 8.2, 2.4)
        g = R(s * 23.5, -20.6, 6.4, 2.4)   # loker baju
        g.kotak("kayutua", 0, 1.2, 0, 6.4, 2.4, 6.4)
        for a in range(4):
            for z in range(4):
                g.kotak("kayumuda", -2.34 + a * 1.56, -.03, .3 + z * 1.5, 1.46, .1, 1.4), g.kotak("emas", -2.34 + a * 1.56 + .45, -.1, .9 + z * 1.5, .2, .06, .3), g.tulis(str(1 + a + z * 4), -2.34 + a * 1.56 - .2, -.1, 1.25 + z * 1.5, .3, "hitam", tebal=.01)
        g.selesai()
        g = R(s * 24.4, -10.4, 6.6, 2.4)   # rak keranjang dengan handuk terlipat
        g.kotak("kayumuda", 0, 1.2, 0, 6.6, 2.4, .3), g.kotak("kayumuda", 0, 1.2, 1.7, 6.6, 2.4, .2), g.kotak("kayumuda", 0, 2.3, 0, 6.6, .2, 3.4)
        for a in (-3.2, 3.2):
            g.kotak("kayumuda", a, 1.2, 0, .2, 2.4, 3.4)
        for k in range(6):
            a, z = -2.1 + (k % 3) * 2.1, .3 + (k // 3) * 1.6
            g.kotak("anyam", a, 1.1, z, 1.8, 1.8, .9), g.kotak(("nasi", "langit", "sakura")[(k + (s > 0)) % 3], a, 1.1, z + .7, 1.3, 1.2, .35)
        g.selesai()
        g = R(s * 15.5, -6, 8, 1.6)   # bangku kayu panjang
        g.kotak("kayumuda", 0, .8, 1.5, 8, 1.6, .3)
        for a in (-3.4, 3.4):
            g.kotak("kayutua", a, .8, 0, .4, 1.2, 1.5)
        g.selesai()
        g = R(s * 6, -5.4, 2.4, 2.4)   # timbangan badan
        g.kotak("nasi", 0, 1.2, 0, 2.2, 2.2, .3), g.kotak("logam", 0, 2.1, .3, .4, .3, 4), kota.cakram(g, "nasi", 0, 1.9, 4.9, .9, .2, 24), kota.cakram(g, "tomat", 0, 1.78, 4.9, .7, .04, 24), g.kotak("hitam", .2, 1.72, 5, .5, .04, .07)
        g.selesai()
        g = R(s * 25.4, -5, 3.4, 3.4)   # kursi pijat (kiri) / meja rias pengering rambut (kanan)
        if s < 0:
            g.kotak("karet", 0, 1.7, 0, 3, 3.2, 1.4), g.kotak(kain("#7a2c3a"), 0, 1.6, 1.4, 2.6, 2.6, .8), g.kotak(kain("#7a2c3a"), 0, 3, 1.4, 2.6, .8, 4.4), g.kotak(kain("#5b1f2b"), 0, 3, 5.8, 2.4, .9, .8)
            for a in (-1.5, 1.5):
                g.kotak("karet", a, 1.8, 1.4, .5, 2.8, 1.8)
            g.kotak("kuningcat", 0, .1, 1, 1.4, .08, .3), g.tulis("100円", 0, .02, .55, .35, "hitam", tebal=.01)
        else:
            g.kotak("nasi", 0, 2.2, 0, 3.4, 2.4, 3), g.kotak("kayumuda", 0, 2.1, 3, 3.6, 2.6, .2), g.kotak("kayutua", 0, 3.2, 3.2, 3.4, .3, 3.6), g.kotak("kaca", 0, 3, 3.5, 3, .1, 3)
            g.kotak("sakura", -.8, 1.6, 3.2, .7, 1, .6), g.tabung("sakura", [(-.8, 1.4, 3.8), (-.8, .9, 4)], .2, 10), g.tiang("nasi", .8, 1.8, 3.2, .25, .9, n=10), g.tiang("biru", 1.3, 2, 3.2, .2, .7, n=10)
        g.selesai()
        for a, l in ((s * 6.5, 11), (s * 23.75, 11.5)):   # dinding kaca, pintu geser di x = ±15
            g = R(a, -1, l, .5)
            g.kotak("logam", 0, .25, 0, l, .5, .3), g.kotak("logam", 0, .25, 4.8, l, .5, .35), g.kotak("kacabening", 0, .25, .3, l, .1, 4.5)
            for k in np.linspace(-l / 2, l / 2, 4):
                g.kotak("logam", k, .25, 0, .25, .5, 5.1)
            g.selesai()
        g = R(s * 15, -1, 7, .5, "hias")
        g.kotak("logam", 0, .25, 4.8, 6.6, .5, .35), g.kotak("kayutua", 0, 0, 5.2, 4, .2, 1.1), g.tulis("浴室", 0, -.12, 5.75, .7, "nasi", tebal=.01)
        g.kotak("kacabening", s * 2.2, .5, .3, 2.6, .1, 4.5), g.kotak("logam", s * 3.4, .5, 0, .2, .3, 4.8)
        g.selesai()
        g = R(s * 15, 4, 22, 1.6)   # tempat cuci badan: keran, shower, cermin
        g.kotak("ubinbiru2", 0, 1.1, 0, 22, 1, 1.2), g.kotak("nasi", 0, 1.1, 1.2, 22.2, 1.1, .15), g.kotak("nasi", 0, 1.5, 0, 22, .4, 3.8)
        for k in range(5):
            a = -8.4 + k * 4.2
            g.kotak("kaca", a, 1.28, 2.3, 2.6, .06, 1.3), g.kotak("logam", a, 1.26, 2.2, 2.8, .1, .1), g.tabung("logam", [(a + .9, 1.2, 1.5), (a + .9, .9, 2), (a + .9, .9, 2.4)], .06, 6), g.tiang("logam", a + .9, .78, 2.3, .22, .25, .1, 10)
            g.gumpal("tomat", a - .5, .55, 1.5, .14, 1, 0, 6), g.gumpal("biru", a - .1, .55, 1.5, .14, 1, 0, 6), g.tiang("nasi", a - 1, .9, 1.35, .17, .55, n=8), g.tiang("sakura", a - 1.4, .9, 1.35, .15, .45, n=8)
            g.tiang("nasi", a, -1, 0, .55, .9, .5, 14), g.tiang("nasi", a, -1, .9, .6, .1, n=14)   # kursi plastik
            ember(g, a + .1, -1, 1, "kuningcat", .8)
        g.selesai()
        g = R(s * 15, 10.2, 26, 6.6)   # bak mandi besar
        g.kotak("ubinbiru2", 0, 3.3, 0, 26, 6.6, 1.9), g.kotak("airpanas", 0, 3.3, 1.9, 25, 5.6, .08)
        for a, q, l, t in ((0, .3, 26.2, .6), (0, 6.3, 26.2, .6), (-12.8, 3.3, .6, 6.6), (12.8, 3.3, .6, 6.6)):
            g.kotak("nasi", a, q, 1.9, l, t, .3)
        g.kotak("nasi", s * 1, 3.3, 1.9, .5, 6.6, .3), g.kotak("ubinbiru", s * 1, 3.3, 0, .4, 6.6, 1.9)   # sekat: bak air panas dan bak jet
        g.tabung("logam", [(s * 8, 6.6, 3.4), (s * 8, 5.6, 3.4), (s * 8, 5.4, 2.8)], .2, 8), g.kotak("kayutua", -s * 7, -.06, .4, 4, .1, 1.1), g.tulis("あつい" if s < 0 else "ぬるい", -s * 7, -.13, .95, .6, "nasi", tebal=.01), g.kotak("kayutua", s * 7, -.06, .4, 4, .1, 1.1), g.tulis("ジェット", s * 7, -.13, .95, .55, "nasi", tebal=.01)
        for k in range(5):
            g.kotak("airjernih", s * (2.4 + k * 1.1), 3.3, 1.99, .5, 4.6, .02)   # riak bak jet
        g.selesai()
        g = R(s * 2.2, 5.2, 1.6, 4)   # tumpukan ember dan kursi di samping sekat
        for k in range(4):
            ember(g, 0, 1, k * .55, "kuningcat", .8)
        for k in range(3):
            g.tiang("nasi", 0, 3, k * .9, .55, .9, .5, 14)
        g.selesai()
    g = R(-4.8, -9.6, 3, 2.6)   # lemari kopi susu
    g.kotak("nasi", 0, 1.3, 0, 3, 2.6, 5), g.kotak("kacabening", 0, -.05, .6, 2.6, .1, 3.8), g.kotak("biru", 0, 1.3, 5, 3, 2.6, .9), g.tulis("牛乳", 0, -.06, 5.45, .6, "nasi", tebal=.01)
    for z in (1, 2.3, 3.5):
        g.kotak("logam", 0, 1.2, z - .1, 2.6, 2.2, .08)
        for k in range(5):
            g.tiang(("krem", "kopi", "nasi")[int(z) % 3], -1 + k * .5, .6, z, .18, .9, .14, 8)
    g.selesai()
    hias((-28.4, -15, 1.2, 1), (28.4, -15, 1.2, 0)), keset("ゆ", "biru", 6), lampu((-15, 0, 15), 6000, (1, .86, .66))


# ---------------------------------------------------------------- sushi ban berjalan (kaiten)
PIRING = (("kuningcat", 120), ("hijautoko", 180), ("tomat", 240), ("biru", 300), ("emas", 500))


def jalur_u(r, y0=-2.8, y1=12, n=9):
    """garis tengah meja lidah berbentuk U (ujung bulat menghadap pintu), digeser sejauh r dari sumbunya"""
    kiri = [(-r, y) for y in np.linspace(y1, y0, n)]
    bulat = [(r * math.cos(a), y0 + r * math.sin(a)) for a in np.linspace(math.pi, 2 * math.pi, 17)[1:-1]]
    return kiri + bulat + [(r, y) for y in np.linspace(y0, y1, n)]


def pita_u(g, m, r1, r2, z1, z2, dy):
    """balok melengkung mengikuti jalur U antara jari-jari r1 dan r2"""
    a, b = jalur_u(r1), jalur_u(r2)
    v = [p for (x1, y1), (x2, y2) in zip(a, b) for p in ((x2, y2 + dy, z1), (x2, y2 + dy, z2), (x1, y1 + dy, z2), (x1, y1 + dy, z1))]
    f = [(i * 4 + k, (i + 1) * 4 + k, (i + 1) * 4 + (k + 1) % 4, i * 4 + (k + 1) % 4) for i in range(len(a) - 1) for k in range(4)]
    g.mesh(m, v, f + [(0, 1, 2, 3), tuple(len(v) - 1 - k for k in range(4))])


def nigiri(g, x, y, z, m, s=1):
    for q in (-.3, .3):
        g.gumpal("nasi", x + q * s, y, z + .12 * s, .26 * s, .6, .05, 6), g.kotak(m, x + q * s, y, z + .2 * s, .36 * s, .62 * s, .1 * s, rot=.1)


def sushi():
    mulai(60, "kayu", "krem", "kayutua", 10, 4.5)
    d = dinding()
    d.kotak("kayutua", 0, -.2, 8.1, 30, .3, 1.7), d.tulis("回転寿司 シロセ丸", 0, -.42, 8.95, 1.25, "nasi")
    d.kotak("nasi", -22, -.1, 4.2, 12, .1, 4.4), d.tulis("お皿の色と値段", -22, -.2, 7.9, .7, "hitam", tebal=.01)   # papan harga warna piring
    for i, (m, h) in enumerate(PIRING):
        a = -26.4 + i * 2.2
        kota.cakram(d, m, a, -.2, 6.2, .8, .1, 20), kota.cakram(d, "nasi", a, -.3, 6.2, .5, .04, 16), d.tulis(f"{h}円", a, -.2, 4.85, .62, "tomat" if m == "emas" else "hitam", tebal=.01)
    for i, (t_, m) in enumerate((("まぐろ", "tomat"), ("サーモン", "jingga"), ("たまご", "kuningcat"), ("えび", "salem"), ("いか", "nasi"))):   # kartu menu
        a = 12 + i * 3.6
        d.kotak("nasi", a, -.1, 4.4, 3, .08, 3.4), d.tulis(t_, a, -.18, 7.2, .5 if len(t_) > 3 else .62, "hitam", tebal=.01), nigiri(d, a, -.4, 5.2, m, 1.6)
    d.selesai()
    g = R(0, 12.4, 46, 3.4, "solid")   # dapur: lemari kaca ikan dan wadah nasi
    g.kotak("logam", 0, 1.7, 0, 46, 3.4, 3.3), g.kotak("nasi", 0, 1.7, 3.3, 46, 3.4, .14)
    for s in (-1, 1):
        a = s * 14
        g.kotak("logam", a, 1.4, 3.44, 13, 2, .3), g.kotak("kacabening", a, 1.4, 3.74, 13, 2, 1.4), g.kotak("logam", a, 1.4, 5.1, 13, 2, .12)
        for k in range(8):
            g.kotak(("tomat", "jingga", "nasi", "salem")[(k + (s > 0)) % 4], a - 5.4 + k * 1.55, 1.3, 3.76, 1.3, 1.2, .35)
        g.tiang("kayumuda", s * 5, 1.7, 3.44, 1.3, .7, n=24), g.tiang("nasi", s * 5, 1.7, 4.1, 1.15, .1, n=24)   # hangiri
        g.kotak("kayumuda", s * 2.2, 1.2, 3.44, 2.2, 1.4, .2), g.kotak("logam", s * 2.2 + .5, 1, 3.66, 1.2, .2, .04)
    g.selesai()
    y0 = -8.4
    g = R(0, y0, 11, 20.8)   # meja lidah dengan ban berjalan
    pita_u(g, "kayutua", 2.8, 5.2, 0, 3.1, -y0), pita_u(g, "kayumuda", 4.2, 5.4, 3.1, 3.35, -y0), pita_u(g, "logam", 2.7, 3.1, 3.1, 3.6, -y0), pita_u(g, "karet", 3.1, 4.2, 3.1, 3.45, -y0)
    jalan = jalur_u(3.65)
    tot = [0] + list(np.cumsum([math.dist(p, q) for p, q in zip(jalan, jalan[1:])]))
    for k, t in enumerate(np.arange(.8, tot[-1] - .6, 1.6)):   # piring di atas ban
        if k % 7 == 6:
            continue
        i = int(np.searchsorted(tot, t)) - 1
        u = (t - tot[i]) / (tot[i + 1] - tot[i])
        x, y = (jalan[i][0] + (jalan[i + 1][0] - jalan[i][0]) * u, jalan[i][1] + (jalan[i + 1][1] - jalan[i][1]) * u - y0)
        m = PIRING[(k * 3) % 5][0]
        g.tiang(m, x, y, 3.45, .5, .08, .55, 16), g.tiang("nasi", x, y, 3.5, .36, .05, n=14)
        if k % 4 == 3:
            g.tiang("karet", x, y, 3.55, .26, .3, n=12), g.gumpal("jingga", x, y, 3.88, .2, .5, .2, 6)   # gunkan
        else:
            nigiri(g, x, y, 3.55, ("tomat", "jingga", "kuningcat", "salem", "nasi")[k % 5], .9)
    for s in (-1, 1):   # keran air panas teh, acar jahe, kecap di tepi meja
        for y in np.arange(-1.6, 11, 4.8):
            a = s * 4.8
            g.kotak("logam", a, y - y0, 3.35, .5, .8, .7), g.kotak("hitam", a - s * .26, y - y0, 3.7, .06, .3, .2), g.kotak("sakura", a, y - y0 + 1.1, 3.35, .5, .6, .4), g.tiang("karet", a, y - y0 - 1, 3.35, .14, .6, .08, 8)
            g.tiang("nasi", a + s * .1, y - y0 + 2.2, 3.35, .22, .5, n=10), g.tiang("hijautoko", a + s * .1, y - y0 + 2.2, 3.6, .23, .12, n=10)
    for a, y, n, m in ((-4.9, 3, 4, "kuningcat"), (4.9, -2, 3, "tomat"), (4.9, 7.6, 5, "hijautoko")):   # tumpukan piring habis dimakan
        for k in range(n):
            g.tiang(PIRING[(k + int(y)) % 3][0] if k % 2 else m, a, y - y0, 3.35 + k * .1, .5, .09, .55, 14)
    g.selesai()
    for s in (-1, 1):
        for y in np.arange(-2.6, 10, 2.5):
            g = R(s * 7.1, y, 1.5, 1.5)
            g.tiang("logam", 0, .75, 0, .6, .12, n=16), g.tiang("logam", 0, .75, .1, .13, 1.9), g.tiang("tomat", 0, .75, 2, .8, .4, n=20)
            g.selesai()
        for y in (-11, -3, 5):   # meja box dengan tablet pesanan
            g = R(s * 20, y, 3.6, 4.8)
            g.kotak("kayumuda", 0, 2.4, 2.7, 3.6, 4.8, .25), g.kotak("kayutua", 0, 2.4, 0, .5, .5, 2.7), g.kotak("kayutua", 0, 2.4, 0, 2.4, 2.4, .15)
            g.kotak("karet", 0, 4.2, 2.95, .8, .5, .3), g.kotak("karet", 0, 4.4, 3.2, 1.6, .2, 1.1), g.kotak("layar", 0, 4.28, 3.3, 1.4, .05, .85)   # tablet
            g.kotak("logam", s * 1.2, 4.3, 2.95, .5, .8, .7), g.kotak("sakura", -s * 1.2, 4.2, 2.95, .5, .6, .4), g.tiang("karet", -s * .6, 4.3, 2.95, .14, .6, .08, 8)
            for a, q, m in ((-.8, 1.2, "tomat"), (.8, 2.4, "kuningcat")):
                g.tiang(m, a, q, 2.95, .5, .08, .55, 16), nigiri(g, a, q, 3.05, ("jingga", "tomat")[q > 2], .9)
            for a in (-1, 1):
                g.tiang("nasi", a * 1.1, .6, 2.95, .22, .5, n=10), g.tiang("hijautoko", a * 1.1, .6, 3.2, .23, .12, n=10)
            g.selesai()
            for q in (-1, 1):   # kursi sofa di kiri kanan meja
                g = R(s * 20 + q * 3.2, y, 2.4, 4.8)
                g.kotak(kain("#8e2a33"), 0, 2.4, 0, 2.2, 4.6, 1.5), g.kotak(kain("#b8323a"), 0, 2.4, 1.5, 2.2, 4.6, .35), g.kotak(kain("#8e2a33"), q * .85, 2.4, 1.5, .5, 4.6, 2.4)
                g.selesai()
    mesin(-9.4, -19.4, "tomat", "受付", 3.2, 5.8)
    bangku(-21, -20.4, 4, "tomat", "nasi"), kasir(20, -20, 9, "tomat", "お会計", 1)
    for a in (-12, -4, 4, 12):
        g = R(a, 2, .1, .1, "hias")
        g.gumpal("lampion", 0, 0, 8.2, .8, 1.15, 0, 14), g.tiang("karet", 0, 0, 9.05, .3, .2, n=12), g.tiang("karet", 0, 0, 7.1, .3, .2, n=12)
        g.selesai()
    hias((-28, 13, 1.2, 1), (28, 13, 1.2, 0), (-28, -21, 1.1, 2), (28.4, -14, 1.1, 1)), keset("いらっしゃいませ", "tomat", 8.6), lampu((-16, 0, 16), 6000, (1, .86, .64))


# ---------------------------------------------------------------- bank
def bank():
    mulai(60, "ubin", "putih", "hijautoko", 10.4, 4.5)
    d = dinding()
    d.kotak("hijautoko", 0, -.2, 8.3, 22, .3, 1.6), d.tulis("シロセ銀行", 0, -.42, 9.1, 1.2, "nasi")
    kota.cakram(d, "kayutua", -21, -.1, 7.6, 1.6, .14, 28), kota.cakram(d, "nasi", -21, -.26, 7.6, 1.38, .06, 28)   # jam dinding besar
    for k in range(12):
        t = k * math.pi / 6
        d.kotak("hitam", -21 + math.cos(t) * 1.15, -.32, 7.55 + math.sin(t) * 1.15, .14, .04, .14)
    d.kotak("hitam", -21, -.36, 7.6, .1, .04, .95), d.kotak("hitam", -20.7, -.38, 7.55, .7, .04, .1)
    d.kotak("karet", 17, -.2, 6.4, 12, .3, 3.2), d.tulis("お呼び出し番号", 17, -.4, 9, .62, "nasi", tebal=.01)   # papan nomor panggilan
    for i, (n, w) in enumerate((("0123", "1"), ("0124", "2"), ("0125", "3"))):
        d.tulis(n, 14.2 + i * 2.9, -.4, 7.6, .72, "neon3", tebal=.01), d.tulis(f"{w}番", 14.2 + i * 2.9, -.4, 6.8, .5, "neon2", tebal=.01)
    d.selesai()
    for x in (-16, -4, 8):   # meja kantor di balik loket
        g = R(x, 12.6, 7, 3)
        g.kotak("nasi", 0, 1.5, 2.8, 7, 3, .2), g.kotak("logam", -3.2, 1.5, 0, .3, 2.8, 2.8), g.kotak("logam", 3.2, 1.5, 0, .3, 2.8, 2.8)
        g.kotak("karet", -1.4, 2.2, 3, 2.4, .3, 1.6), g.kotak("layar", -1.4, 2.04, 3.1, 2.1, .05, 1.3), r.tumpukan(g, 1.8, 1.6, 3, 3)
        g.selesai()
    g = R(-6, 15.4, 36, 1.5, "solid")   # lemari arsip
    g.kotak("logam", 0, .75, 0, 36, 1.5, 4.4)
    for k in range(12):
        for z in range(3):
            g.kotak("abu", -16.5 + k * 3, -.03, .4 + z * 1.35, 2.8, .1, 1.15), g.kotak("karet", -16.5 + k * 3, -.1, .9 + z * 1.35, .8, .08, .14)
    g.selesai()
    g = R(-2, 7.2, 40, 3.6, "solid")   # konter loket (窓口)
    g.kotak("nasi", 0, 1.8, 0, 40, 3.6, 3.3), g.kotak("hijautoko", 0, -.04, .3, 40, .1, .5), g.kotak("kayumuda", 0, 1.8, 3.3, 40.4, 4, .22)
    for i in range(5):
        a = -16 + i * 8
        g.kotak("kacabening", a, 1.8, 3.52, 6.4, .1, 3.2), g.kotak("logam", a, 1.8, 6.7, 6.6, .3, .2), g.kotak("logam", a, 1.8, 3.52, 3, .3, .3)
        g.kotak("hijautoko", a, 1.7, 7.2, 2.4, .3, 1.3), g.tulis(str(i + 1), a, 1.5, 7.85, .9, "nasi", tebal=.02)
        g.kotak("karet", a + 1.4, 3, 3.52, 1.8, .2, 1.2), g.kotak("logam", a - 1.2, .8, 3.52, 1.6, 1.1, .12), g.tiang("karet", a + 1.4, .7, 3.52, .2, .5, n=10), g.tabung("hitam", [(a + 1.5, .7, 4), (a + 1.7, .5, 4.6)], .05, 5)
        g.kotak("nasi", a, -.06, 1.6, 2.6, .06, .8), g.tulis("窓口", a, -.1, 2, .5, "hijautoko", tebal=.01)
        g.kotak("logam", a + 4, 1.8, 3.52, .25, 3.6, 3.4)
    g.selesai()
    for i in range(5):   # kursi depan loket
        g = R(-18 + i * 8, 4.4, 1.6, 1.6)
        g.tiang("logam", 0, .8, 0, .6, .12, n=16), g.tiang("logam", 0, .8, .1, .13, 1.7), g.tiang("hijautoko", 0, .8, 1.8, .8, .4, n=20)
        g.selesai()
    g = R(24, 3.6, 9, 7.6)   # bilik konsultasi
    for a in (-4.4, 4.4):
        g.kotak("nasi", a, 3.8, 0, .3, 7.6, 5.4)
    g.kotak("nasi", 0, 7.4, 0, 9, .3, 5.4), g.kotak("hijautoko", 0, -.2, 5.4, 9.2, .4, 1.3), g.tulis("ご相談窓口", 0, -.42, 6.05, .75, "nasi", tebal=.01)
    g.kotak("kayumuda", 0, 4, 2.6, 5, 2.6, .2), g.kotak("logam", 0, 4, 0, .5, .5, 2.6), g.kotak("nasi", -1, 3.8, 2.8, 1.4, 1, .05), g.tiang("karet", .8, 3.6, 2.8, .1, .5)
    for q in (1.6, 6.4):
        g.kotak("hijautoko", 0, q, 1.4, 2, 1.8, .3), g.kotak("hijautoko", 0, q + (.8 if q > 4 else -.8), 1.7, 2, .3, 1.8)
        for p in (-.8, .8):
            g.kotak("logam", p, q, 0, .15, .15, 1.4)
    tanam(g, 3.2, 6.6, .8, 1)
    g.selesai()
    g = R(-22.4, -9.4, 15, 1)   # sudut ATM
    g.kotak("nasi", 0, .5, 0, 15, .6, 7.2), g.kotak("hijautoko", 0, .1, 6.2, 15, .3, 1), g.tulis("ATMコーナー", 0, -.08, 6.7, .7, "nasi", tebal=.01)
    g.selesai()
    for i, x in enumerate((-26.4, -22.4, -18.4)):
        mesin(x, -12, "hijautoko", "ATM", 3.2, 6, "layar")
    for x in (-24.4, -20.4, -16.3):
        g = R(x, -12, .3, 2.6)
        g.kotak("logam", 0, 1.3, 0, .2, 2.6, 5.2)
        g.selesai()
    for y in (-7, -2.4):   # sofa tunggu menghadap loket
        for x in (-8, 6):
            g = R(x, y, 11, 2.4)
            g.kotak(kain("#3f7a63"), 0, 1.4, 0, 11, 2, 1.5), g.kotak(kain("#4f9a7c"), 0, 1.4, 1.5, 11, 2, .4), g.kotak(kain("#3f7a63"), 0, .3, 1.5, 11, .6, 1.7)
            for a in (-5.5, 5.5):
                g.kotak(kain("#3f7a63"), a, 1.3, 0, .6, 2.2, 2.4)
            g.selesai()
    mesin(8.6, -17.6, "biru", "番号札", 2.6, 5.4)
    g = R(8.6, -17.6, .1, .1, "hias")
    g.kotak("nasi", 0, -.25, 2.7, .7, .05, .5)
    g.selesai()
    g = R(18.4, -9.4, 7, 2.6)   # meja tulis formulir
    g.kotak("kayumuda", 0, 1.3, 3.4, 7, 2.6, .2), g.kotak("logam", 0, 1.3, 0, .5, .5, 3.4), g.kotak("logam", 0, 1.3, 0, 3, 1.6, .15), g.kotak("logam", 0, 2.4, 3.6, 7, .3, 1.4)
    for k in range(6):
        g.kotak(("nasi", "sakura", "langit", "kuningcat", "nasi", "hijautoko")[k], -2.9 + k * 1.16, 2.2, 3.7, 1, .2, 1.1)
    for a in (-2, 1.6):
        g.kotak("nasi", a, 1, 3.6, 1.4, 1.8, .03), g.tabung("hitam", [(a + .6, .6, 3.65), (a + 1.4, .9, 3.65)], .05, 5)
    g.selesai()
    g = R(24.4, -17.6, 6, 2)   # rak brosur
    g.kotak("logam", 0, 1.2, 0, 6, 1.6, 5.6), g.tulis("パンフレット", 0, -.08, 6.1, .6, "hijautoko", tebal=.01)
    for z in range(4):
        g.kotak("logam", 0, .2, .6 + z * 1.25, 6, .6, .1)
        for k in range(4):
            g.kotak(WARNA[(k + z * 2) % 8], -2.1 + k * 1.4, .25, .7 + z * 1.25, 1.1, .2, 1.1)
    g.selesai()
    hias((-28, 13, 1.2, 1), (28.4, -21, 1.2, 0), (-28.4, -21, 1.2, 2)), r.apar(28.4, 13.6)
    tempat_sampah(14, -21.2), keset("いらっしゃいませ", "hijautoko", 9), lampu((-16, 0, 16), 7600, (1, .97, .92))


# ---------------------------------------------------------------- supermarket
def kulkas_terbuka(x, y, w, teks, m, isi):
    """lemari pendingin terbuka berlapis; isi = warna lauk di atas baki per papan"""
    g = R(x, y, w, 3.6, "solid")
    g.kotak("logam", 0, 3.3, 0, w, .6, 7.2), g.kotak("nasi", 0, .6, 0, w, 1.2, 1.6), g.kotak(m, 0, -.03, .5, w, .1, .6), g.kotak("logam", 0, 2.6, 7, w, 2, .5)
    for a in (-w / 2, w / 2):
        g.kotak("logam", a, 1.8, 0, .3, 3.6, 7.5)
    papan_nama(g, teks, 0, .4, 7.4, min(w - 1, 1.2 * len(teks) + 3), m), g.kotak("dingin", 0, .3, 6.8, w - .4, .2, .15)
    for i, z in enumerate((1.6, 3.2, 4.8)):
        g.kotak("logam", 0, 1.2 + i * .3, z - .1, w, 2 - i * .3, .1)
        for k in range(int(w / 1.6)):
            a = -w / 2 + .8 + k * 1.6
            c = isi[(k // 2 + i) % len(isi)]
            g.kotak("nasi", a, .9 + i * .3, z, 1.3, 1, .15), g.kotak(c, a, .9 + i * .3, z + .15, 1.1, .8, .18), g.kotak("kacabening", a, .9 + i * .3, z + .33, 1.3, 1, .05)
            if (k + i) % 4 == 0:
                g.kotak("kuningcat", a, .38 + i * .3, z + .05, .7, .05, .26)
    g.selesai()


def meja_sayur(x, y, w, isi, teks, m):
    """meja miring berisi peti sayur & buah"""
    g = R(x, y, w, 4.4)
    g.kotak("kayutua", 0, 2.2, 0, w, 4.4, 2), g.kotak(m, 0, -.04, .4, w, .1, 1.2), g.tulis(teks, 0, -.12, 1, .85, "nasi", tebal=.01)
    n = len(isi)
    for i, (c, b) in enumerate(isi):
        a = (i - (n - 1) / 2) * w / n
        for q, z in ((1.1, 2), (3.1, 2.6)):
            g.kotak("kayumuda", a, q, z, w / n - .3, 1.9, .5)
            for k in range(int((w / n - .6) / (b * 1.6))):
                p = a - (w / n - .6) / 2 + b * .8 + k * b * 1.6
                if c == "pisang":
                    g.tabung("kuningcat", [(p - .4, q - .3, z + .6), (p, q, z + .75), (p + .4, q + .3, z + .6)], .16, 6)
                else:
                    g.gumpal(c, p, q - .3, z + .5 + b * .5, b * .8, .85, .12, 7), g.gumpal(c, p + .2, q + .4, z + .5 + b * .5, b * .8, .85, .12, 7)
        g.kotak("nasi", a, -.1, 2.9, 1.8, .06, .6), g.tulis(f"{(i * 3 + 1) * 49 + 49}円", a, -.13, 3.2, .4, "tomat", tebal=.01)
    g.selesai()


def troli(g, x, y, z=0, m="logam"):
    g.kotak(m, x, y, z + 1.6, 1.8, 2.6, .1)
    for a in (-.9, .9):
        g.tabung(m, [(x + a, y - 1.3, z + 3.2), (x + a, y - 1.3, z + 1.6), (x + a * .8, y + 1.3, z + 1.6), (x + a, y + 1.6, z + 3.2)], .07, 5)
    g.tabung(m, [(x - .9, y - 1.3, z + 3.2), (x + .9, y - 1.3, z + 3.2)], .07, 5), g.tabung(m, [(x - .9, y + 1.6, z + 3.2), (x + .9, y + 1.6, z + 3.2)], .07, 5), g.tabung("tomat", [(x - .9, y + 1.9, z + 3.6), (x + .9, y + 1.9, z + 3.6)], .12, 6)
    for a in (-.75, .75):
        g.tabung(m, [(x + a, y + 1.6, z + 3.2), (x + a, y + 1.9, z + 3.6)], .06, 5)
        for q in (-1.1, 1.1):
            g.tabung("karet", [(x + a, y + q - .12, z + .25), (x + a, y + q + .12, z + .25)], .25, 8), g.tabung(m, [(x + a, y + q, z + .25), (x + a, y + q * .9, z + 1.6)], .05, 5)


def supermarket():
    bahan("ungu", "#5b2d6e", .5, .1)
    mulai(64, "ubin", "putih", "tomat", 10.5, 5)
    d = dinding()
    d.kotak("tomat", -4, -.2, 9, 30, .3, 1.3), d.tulis("スーパー シロセ  毎日安い！", -4, -.42, 9.65, 1, "nasi")
    d.selesai()
    kulkas_terbuka(-20, 13, 22, "精肉", "tomat", ("salem", "tomat", "sakura", "salem"))
    kulkas_terbuka(2, 13, 20, "鮮魚", "biru", ("jingga", "ikan", "nasi", "tomat"))
    g = R(22, 12.2, 16, 4, "solid")   # tumpukan karung beras
    g.kotak("kayumuda", 0, 2, 0, 16, 4, .5), papan_nama(g, "お米 5kg 1980円", 0, 3.6, 6, 10, "hijautoko")
    for k in range(18):
        a, q, z = -6 + (k % 6) * 2.4, 2.6 - .8 * ((k // 6) % 2), .5 + (k // 6) * 1.2
        g.kotak(("nasi", "krem")[k % 2], a, q, z, 2.2, 1.6, 1.1), g.kotak(("hijautoko", "tomat", "biru")[k % 3], a, q - .82, z + .3, 1.4, .04, .5), g.tulis("米", a, q - .85, z + .55, .4, "nasi", tebal=.01)
    g.selesai()
    meja_sayur(-21, 2.4, 13, (("sayur", .5), ("tomat", .4), ("ungu", .38)), "野菜", "hijautoko")
    meja_sayur(-21, -7.4, 13, (("jeruk", .42), ("pisang", .5), ("tomat", .5)), "果物", "jingga")
    rak(1, 2.4, 16, ("kantong", "kotak", "kantong"), "お菓子", "jingga", .72)
    rak(1, -7.4, 16, ("botol", "botol", "cup"), "飲み物・カップ麺", "biru", .72)
    g = R(21, 4.8, 13, 3.6)   # bento & lauk, ada stiker setengah harga
    g.kotak("logam", 0, 1.8, 0, 13, 3.6, 2.6), g.kotak("kuningcat", 0, -.04, .5, 13, .1, 1.2), g.tulis("お弁当・お惣菜", 0, -.12, 1.1, .8, "tomat", tebal=.01), g.kotak("kacabening", 0, 1.8, 2.6, 13, 3.6, .1)
    for k in range(8):
        a, q = -4.8 + (k % 4) * 3.2, 1 + (k // 4) * 1.8
        g.kotak("karet", a, q, 2.7, 2.6, 1.6, .35), g.kotak("nasi", a - .6, q, 3.05, 1.2, 1.4, .1), g.gumpal("tomat", a - .6, q, 3.2, .18, 1, 0, 5), g.kotak(("jingga", "kayutua")[k % 2], a + .6, q + .3, 3.05, 1, .6, .2), g.kotak("daun", a + .4, q - .4, 3.05, .5, .5, .15), g.kotak("kacabening", a, q, 3.05, 2.6, 1.6, .3)
        if k % 3 != 1:
            g.tiang("kuningcat", a + .7, q - .3, 3.36, .42, .04, n=16), g.tulis("半額", a + .7, q - .3, 3.42, .26, "tomat", 0, .01)
    g.selesai()
    g = R(21, -7.4, 13, 3)   # roti
    g.kotak("kayumuda", 0, 1.5, 0, 13, 3, .4), g.kotak("kayumuda", 0, 2.6, 0, 13, .4, 3.8), papan_nama(g, "パン", 0, 2.4, 3.8, 5, "jingga")
    for i, z in enumerate((.4, 1.6, 2.8)):
        g.kotak("kayumuda", 0, 1.4 - i * .2, z, 13, 2.2 - i * .4, .12)
        for k in range(8):
            a = -5.6 + k * 1.6
            if (k + i) % 3 == 0:
                g.gumpal("cokelatmuda", a, 1 - i * .2, z + .45, .55, .6, .1, 8), g.gumpal("cokelatmuda", a + .3, 1.4 - i * .2, z + .45, .5, .6, .1, 8)
            else:
                g.kotak("cokelatmuda", a, 1 - i * .2, z + .12, 1.2, 1.1, .7), g.kotak("kacabening", a, 1 - i * .2, z + .12, 1.3, 1.2, .78), g.kotak(WARNA[(k + i) % 8], a, .44 - i * .2, z + .3, .6, .04, .3)
    g.selesai()
    g = R(-13, -21.4, 9, 2.8)   # keranjang & troli belanja
    for k in range(6):
        g.kotak("tomat", -2.4, 1.2, k * .5, 2.6, 1.8, .55), g.kotak("nasi", -2.4, .28, k * .5 + .1, 1.6, .04, .25)
    g.tabung("karet", [(-3.4, 1.2, 3.1), (-2.4, 1.2, 3.8), (-1.4, 1.2, 3.1)], .08, 6)
    for k in range(3):
        troli(g, 1.6 + k * .5, 1 + k * .45)
    g.selesai()
    for x in (6, 10.4):   # kasir mandiri
        mesin(x, -15.2, "biru", "セルフ", 3.4, 5, "layar")
    kasir(21.4, -15.2, 13, "tomat", "レジ", 2)
    g = R(21.4, -15.2, .1, .1, "hias")
    for a in (-3.25, 3.25):
        g.tiang("logam", a + 2, -.2, 3.5, .08, 3.2), g.kotak("tomat", a + 2, -.2, 6.7, 1.4, .3, 1), g.tulis(str(1 + (a > 0)), a + 2, -.38, 7.2, .7, "nasi", tebal=.01)
    g.selesai()
    g = R(19, -21.6, 9, 2.6)   # meja kemas (サッカー台)
    g.kotak("nasi", 0, 1.3, 0, 9, 2.6, 3), g.kotak("kayumuda", 0, 1.3, 3, 9.2, 2.8, .2), g.kotak("tomat", 0, -.04, 1.4, 9, .1, .8), g.tulis("サッカー台", 0, -.12, 1.8, .55, "nasi", tebal=.01)
    g.kotak("logam", 3.6, 2.2, 3.2, .8, .6, 2.2), g.tiang("nasi", 3.6, 1.9, 4.6, .3, .7, n=10)
    for a in (-2.6, 0):
        g.kotak("tomat", a, 1.4, 3.2, 2.2, 1.6, 1), g.gumpal(("sayur", "jeruk")[a < 0], a, 1.4, 4.2, .5, .8, .1, 7)
    g.selesai()
    g = R(27.6, -21.6, 6, 2.4)   # kotak daur ulang
    for k, (m, t_) in enumerate((("kuningcat", "パック"), ("hijautoko", "トレー"), ("biru", "ペット"))):
        a = -2 + k * 2
        g.kotak(m, a, 1.2, 0, 1.8, 2.2, 3.4), g.kotak("karet", a, .4, 3, 1, .3, .2), g.kotak("nasi", a, -.04, 1.3, 1.4, .06, 1), g.tulis(t_, a, -.08, 1.8, .4, "hitam", tebal=.01)
    g.kotak("nasi", 0, 2.2, 3.4, 6, .2, 1.3), g.tulis("リサイクル", 0, 2.06, 4.05, .7, "hijautoko", tebal=.01)
    g.selesai()
    hias((-29.6, -21, 1.2, 1), (-29.8, 9, 1.1, 0)), tempat_sampah(12.4, -21.4), keset("いらっしゃいませ", "tomat", 9), lampu((-22, 0, 22), 8600, (1, .97, .92))


SEMUA = {f.__name__: f for f in (bandara, stasiun, ramen, gamecenter, elektronik, manga, maid, depato, bioskop, oleholeh, dek, aulakuil, koban, sento, sushi, bank, supermarket)}
