"""SFX & suasana Shirose. Pakai: python3 sfx.py <belajar|dunia|tambahan|suasana|tempat|suasana-tempat>"""
import sys
from mesin import *


def sfx():
    N = nada
    S = {
        "01-balik-kartu": jadi([(desir(.2, 1800, 5200), .8, 0), (N(WOOD, [(0, 84, .05, 60)], .2), .22, .13)], .4, .08, .45),
        "02-hafal": jadi([(N(KOTO, [(0, 81, .5, 90), (.09, 86, .8, 96)], 1.1), 1, 0), (N(MUSICBOX, [(.09, 98, .6, 60)], 1.1), .3, 0)], 1.2, .3, .6),
        "03-belum-hafal": jadi([(N(MARIMBA, [(0, 67, .3, 70), (.13, 62, .5, 62)], .8), 1, 0)], .9, .2, .5),
        "04-sesi-selesai": jadi([(N(KOTO, [(i * .07, n, 1.4, 78 + i * 4) for i, n in enumerate((62, 66, 69, 74, 78, 81, 86))], 2.6), 1, 0), (N(MUSICBOX, [(.5, 93, 1.2, 70), (.5, 98, 1.2, 70)], 2.6), .4, 0)], 2.8, .4, .7),
        "05-pilih-jawaban": jadi([(N(WOOD, [(0, 79, .06, 80)], .25), 1, 0)], .3, .06, .4),
        "06-benar": jadi([(N(MARIMBA, [(0, 79, .2, 92), (.08, 83, .2, 96), (.16, 86, .6, 104)], 1.0), 1, 0), (N(MUSICBOX, [(.16, 98, .6, 70)], 1.0), .4, 0)], 1.1, .25, .65),
        "07-salah": jadi([(N(MARIMBA, [(0, 58, .25, 84), (.14, 53, .5, 80)], .8), 1, 0), (N(TAIKO, [(0, 52, .3, 50)], .8), .25, 0)], .9, .15, .55),
        "08-ujian-mulai": jadi([(N(TAIKO, [(0, 45, .5, 110), (.32, 45, .5, 90), (.64, 43, 1, 124)], 2.2), 1, 0), (N(KOTO, [(.64, 62, 1.4, 80), (.64, 69, 1.4, 80), (.64, 74, 1.4, 84)], 2.2), .5, 0)], 2.4, .4, .75),
        "09-waktu-hampir-habis": jadi([(N(WOOD, [(i * .5, 86 if i % 2 == 0 else 81, .08, 84) for i in range(4)], 2.0), .8, 0), (N(MUSICBOX, [(0, 81, .5, 50), (1, 81, .5, 50)], 2.0), .35, 0)], 2.1, .12, .5),
        "10-ujian-selesai": jadi([(N(14, [(0, 62, 2.6, 80)], 3.2), .9, 0), (N(KOTO, [(.1, 69, 2, 70), (.35, 74, 2, 74)], 3.2), .5, 0)], 3.4, .45, .65),
        "11-lulus": jadi([(N(TAIKO, [(0, 45, .4, 100), (.2, 45, .4, 90), (.4, 43, 1, 124), (1.2, 43, 1, 120)], 3.6), .8, 0),
                          (N(KOTO, [(.4 + i * .1, n, 1.6, 96) for i, n in enumerate((67, 71, 74, 79, 83, 86, 91))] + [(1.2, n, 2, 104) for n in (67, 74, 79, 83)], 3.6), 1, 0),
                          (N(FLUTE, [(.4, 86, .25, 92), (.65, 88, .25, 92), (.9, 90, .28, 94), (1.2, 91, 1.3, 104)], 3.6), .55, 0),
                          (N(MUSICBOX, [(1.2 + i * .09, n, .8, 72) for i, n in enumerate((91, 95, 98, 103))], 3.6), .4, 0)], 3.8, .4, .8),
    }
    jeda = np.zeros((int(.9 * SR), 2)); semua = []
    for k, w in S.items(): save("sfx-" + k, w); semua += [w, jeda]
    save("sfx-SEMUA-berurutan", np.vstack(semua))


def sfx2():
    N = nada; L = letup
    step = lambda lo, hi, s, extra=None: jadi([(L(s, lo, hi), .8, 0), (L(s, lo, hi), .65, .36)] + ([(extra, .5, 0), (extra, .4, .36)] if extra is not None else []), .75, .04, .4)
    G = {
        "langkah-tanah": step(250, 1200, .09), "langkah-batu": step(900, 3200, .05, N(TAIKO, [(0, 70, .05, 50)], .1)),
        "langkah-kayu": step(180, 900, .07, N(WOOD, [(0, 55, .05, 60)], .15)), "langkah-salju": step(1500, 6500, .17),
        "pintu-geser": jadi([(desir(.42, 500, 1100, .6), .6, 0), (N(WOOD, [(0, 57, .1, 90)], .25), .9, .42)], .8, .15, .5),
        "masuk-toko-lonceng": jadi([(N(MUSICBOX, [(0, 91, .4, 90), (.16, 86, .9, 86)], 1.4), 1, 0)], 1.6, .4, .5),
        "npc-ngomong": jadi([(N(MARIMBA, [(i * .075, p, .06, 78) for i, p in enumerate((74, 77, 74, 79, 76))], .5), 1, 0)], .6, .05, .4),
        "buka-kotak": jadi([(N(KOTO, [(0, 74, .3, 74), (.05, 81, .4, 78)], .6), 1, 0)], .7, .15, .4),
        "tutup-kotak": jadi([(N(KOTO, [(0, 81, .2, 68), (.05, 74, .3, 66)], .5), 1, 0)], .6, .12, .35),
        "koin": jadi([(N(MUSICBOX, [(0, 95, .1, 100), (.07, 100, .6, 112)], .9), 1, 0)], 1, .2, .5),
        "beli-barang": jadi([(N(MUSICBOX, [(0, 88, .1, 90), (.08, 92, .1, 94), (.16, 95, .7, 104)], 1), 1, 0), (L(.06, 2000, 7000), .4, 0), (L(.06, 2000, 7000), .3, .12)], 1.2, .25, .55),
        "ganti-baju": jadi([(desir(.28, 900, 3800, .5), .7, 0), (desir(.22, 3000, 1200, .4), .5, .2), (N(MUSICBOX, [(.38, 93, .5, 70), (.44, 98, .5, 70)], 1.1), .5, 0)], 1.2, .2, .45),
        "lonceng-kuil": jadi([(N(14, [(0, 43, 4, 110)], 4.5), 1, 0), (N(TAIKO, [(0, 40, 1, 60)], 1), .3, 0)], 4.6, .6, .6),
        "tepuk-doa": jadi([(L(.07, 900, 4500, 7), 1, 0), (L(.07, 900, 4500, 7), .95, .55)], 1.2, .4, .5),
        "tidur": jadi([(N(MUSICBOX, [(i * .32, p, 1.2, 66 - i * 4) for i, p in enumerate((88, 84, 79, 76, 72))], 3), 1, 0)], 3.2, .6, .45),
        "bangun-pagi": jadi([(N(FLUTE, [(0, 79, .25, 70), (.25, 84, .25, 76), (.5, 88, .8, 82)], 1.6), .8, 0), (N(KOTO, [(.5, 72, 1, 72), (.5, 79, 1, 72)], 1.6), .5, 0)], 1.9, .4, .5),
        "potong-bahan": jadi([(N(WOOD, [(i * .15, 62 + i % 2, .05, 86) for i in range(5)], .9), .7, 0)] + [(L(.03, 2500, 8000), .4, i * .15) for i in range(5)], 1, .06, .45),
        "goreng-desis": jadi([(L(1.6, 3000, 11000, 1.6), 1, 0)] + [(L(.02, 1500, 7000), rng.uniform(.4, .9), rng.uniform(.1, 1.4)) for _ in range(16)], 1.8, .05, .4),
        "masakan-jadi": jadi([(N(MARIMBA, [(0, 72, .15, 90), (.1, 76, .15, 92), (.2, 79, .15, 96), (.34, 84, .7, 108)], 1.2), 1, 0), (N(MUSICBOX, [(.34, 96, .8, 80), (.34, 91, .8, 74)], 1.4), .5, 0)], 1.6, .25, .6),
        "buka-kunci": jadi([(L(.04, 1800, 6000), .8, 0), (N(WOOD, [(.1, 76, .05, 100)], .3), .8, 0), (N(KOTO, [(.22 + i * .06, p, 1, 88) for i, p in enumerate((69, 74, 78, 81, 86))], 1.8), 1, 0)], 2, .35, .6),
        "naik-level": jadi([(N(KOTO, [(i * .05, p, 1.2, 90) for i, p in enumerate((62, 67, 69, 74, 79, 81, 86, 91))], 2.4), .9, 0), (N(FLUTE, [(.42, 86, .2, 94), (.62, 91, 1.1, 104)], 2.4), .7, 0), (N(TAIKO, [(.42, 43, 1, 116)], 2), .6, 0), (N(MUSICBOX, [(.62, 98, 1, 80), (.72, 103, 1, 80)], 2.4), .4, 0)], 2.7, .4, .75),
        "hitung-mundur": jadi([(N(TAIKO, [(0, 52, .3, 96), (.7, 52, .3, 96), (1.4, 52, .3, 100), (2.1, 43, 1.2, 126)], 3), 1, 0), (N(MARIMBA, [(0, 72, .2, 84), (.7, 72, .2, 84), (1.4, 72, .2, 88), (2.1, 84, .8, 110)], 3), .7, 0)], 3.2, .25, .7),
        "combo-naik": jadi([(N(MARIMBA, [(i * .22 + j * .06, p + i * 2, .2, 92 + i * 6) for i in range(4) for j, p in enumerate((76, 83))], 1.4), 1, 0)], 1.5, .15, .55),
        "game-menang": jadi([(N(SHAMI, [(i * .1, p, .3, 108) for i, p in enumerate((74, 76, 79, 81, 83, 86))] + [(.66, 91, .8, 118), (.66, 79, .8, 110)], 2.2), 1, 0), (N(TAIKO, [(0, 48, .2, 90), (.3, 48, .2, 96), (.66, 43, 1, 124)], 2), .8, 0), (N(FLUTE, [(.66, 91, 1, 106)], 2.2), .5, 0)], 2.4, .35, .75),
        "game-kalah": jadi([(N(SHAKU, [(0, 74, .4, 80), (.4, 72, .4, 74), (.8, 67, 1.3, 70)], 2.6), 1, 0), (N(TAIKO, [(.8, 40, 1, 80)], 2), .4, 0)], 2.8, .5, .55),
        "tebas-pedang": jadi([(desir(.2, 1500, 8500, .5), 1, 0), (N(MUSICBOX, [(.1, 103, .3, 80)], .5), .2, 0)], .7, .2, .55),
        "pukulan-kena": jadi([(L(.12, 150, 1800, 6), .8, 0), (N(TAIKO, [(0, 45, .5, 126)], .7), 1, 0)], .8, .12, .7),
        "jurus-sihir": jadi([(geseran(400, 2400, .5), .3, 0), (N(MUSICBOX, [(.2 + i * .05, p, .8, 86) for i, p in enumerate((86, 90, 93, 98, 102))], 1.5), .8, 0), (desir(.7, 1200, 7000, .6), .4, 0)], 1.7, .5, .6),
        "bos-muncul": jadi([(N(TAIKO, [(0, 36, 1, 127), (.5, 36, 1, 120), (1, 36, 1.5, 127)] + [(1.5 + k * .08, 43, .1, 70 + k * 5) for k in range(10)] + [(2.4, 33, 2, 127)], 4), 1, 0), (N(STRINGS, [(0, 38, 3.6, 100), (0, 39, 3.6, 90), (1, 45, 2.6, 96)], 4), .4, 0), (N(SHAKU, [(2.4, 87, 1.2, 110)], 4), .5, 0)], 4.3, .5, .8),
    }
    jeda = np.zeros((int(.8 * SR), 2)); semua = []; at = 0; daftar = []
    for i, (k, w) in enumerate(G.items(), 1):
        save(f"dunia-{i:02d}-{k}", w); daftar.append(f"{int(at // 60)}:{int(at % 60):02d} {i}. {k}"); semua += [w, jeda]; at += (len(w) + len(jeda)) / SR
    save("dunia-SEMUA-berurutan", np.vstack(semua)); print("\n".join(daftar))


def suasana():
    D = 20; n = (D + 2) * SR
    m = angin(n, 200, 900) * .12
    for _ in range(26):
        at, f, p, g = rng.uniform(0, D), rng.uniform(2300, 4200), rng.uniform(-.8, .8), rng.uniform(.05, .16)
        for i in range(rng.integers(2, 6)): k = int(.09 * SR); taruh(m, nada_env(np.linspace(f, f * rng.uniform(.8, 1.35), k), .09), at + i * .13, g, p)
    simpan("suasana-1-musim-semi-burung", m, .3)
    t = np.arange(n) / SR; m = angin(n, 200, 800) * .06
    for f, v, p in ((4300, 38, -.5), (5100, 45, .5), (3700, 31, 0)):
        c = pita(rng.normal(0, 1, (n, 1)), f * .93, f * 1.07)[:, 0]; c /= np.abs(c).max()
        c *= (.5 + .5 * np.sign(np.sin(2 * np.pi * v * t)) * .8) * (.35 + .65 * np.clip(np.sin(2 * np.pi * t / 7 + p * 3) + .4, 0, 1)); taruh(m, c, 0, .3, p)
    simpan("suasana-2-musim-panas-semi", m, .22)
    m = angin(n, 250, 1500, .5) * .25
    for _ in range(40): taruh(m, pita(rng.normal(0, 1, (int(.12 * SR), 1)), 2500, 7000)[:, 0] * np.hanning(int(.12 * SR)), rng.uniform(0, D), rng.uniform(.05, .2), rng.uniform(-.8, .8))
    simpan("suasana-3-musim-gugur-daun", m, .28)
    simpan("suasana-4-musim-dingin-angin", angin(n, 180, 650, .8, 5) + angin(n, 900, 1300, .9, 7) * .15, .28)
    m = angin(n, 150, 500) * .08
    for base, p in ((4200, -.6), (3850, .6), (4600, .1)):
        at = rng.uniform(0, 1)
        while at < D + 1:
            for i in range(8): taruh(m, nada_env(base, .045, .004), at + i * .055, .12, p)
            at += rng.uniform(1.1, 2.2)
    simpan("suasana-5-malam-jangkrik", m, .22)
    m = angin(n, 300, 1600, .95, 5) * .7 + angin(n, 60, 300, .7, 5) * .5
    simpan("suasana-6-laut-ombak", m, .32)
    m = pita(rng.normal(0, 1, (n, 2)), 900, 9000); m = m / np.abs(m).max() * .35
    for _ in range(420): taruh(m, nada_env(rng.uniform(900, 2600), .03, .001), rng.uniform(0, D + 1), rng.uniform(.03, .14), rng.uniform(-.9, .9))
    simpan("suasana-7-hujan", m, .28)



def sfx3():
    N = nada
    kilau = lambda t, ns, v=80: (N(MUSICBOX, [(t + i * .07, n, 1, v) for i, n in enumerate(ns)], 3.2), .5, 0)
    engsel = [(N(WOOD, [(0, 50, .1, 100)], .3), .7, 0), (desir(.35, 300, 900, .5), .35, .05)]
    G = {
        "peti-perak": jadi(engsel + [(N(KOTO, [(.35 + i * .07, n, 1, 88) for i, n in enumerate((67, 71, 74, 79))], 1.8), 1, 0), kilau(.6, (91, 95))], 2.0, .3, .6),
        "peti-emas": jadi(engsel + [(N(KOTO, [(.35 + i * .06, n, 1.4, 92) for i, n in enumerate((62, 67, 71, 74, 79, 83, 86))], 2.6), 1, 0), (N(TAIKO, [(.78, 43, 1, 110)], 2), .5, 0), kilau(.8, (91, 95, 98, 103))], 2.8, .35, .7),
        "peti-mitos": jadi(engsel + [(N(TAIKO, [(.4 + k * .07, 48, .1, 60 + k * 5) for k in range(10)] + [(1.15, 41, 1.6, 127)], 3.4), .8, 0), (N(KOTO, [(1.15 + i * .05, n, 2, 98) for i, n in enumerate((55, 62, 67, 71, 74, 79, 83, 86, 91))], 4), 1, 0), (N(FLUTE, [(1.15, 86, .25, 96), (1.4, 88, .25, 98), (1.65, 91, 1.5, 106)], 4), .6, 0), (N(STRINGS, [(1.15, n, 2.2, 90) for n in (55, 62, 67, 71)], 4), .4, 0), kilau(1.7, (91, 95, 98, 103, 107), 90)], 4.2, .45, .8),
        "goresan-kuas": jadi([(desir(.26, 700, 2400, .3), 1, 0)], .35, .05, .3),
        "huruf-selesai": jadi([(N(KOTO, [(0, 74, .5, 80), (.1, 79, .5, 84), (.2, 83, .9, 90)], 1.3), 1, 0)], 1.4, .3, .5),
        "balik-halaman": jadi([(desir(.34, 900, 4200, .45), 1, 0), (desir(.12, 2500, 1200, .2), .4, .28)], .5, .08, .4),
        "achievement": jadi([(N(MARIMBA, [(0, 79, .15, 96), (.09, 83, .15, 98), (.18, 86, .15, 100), (.3, 91, .9, 112)], 1.6), 1, 0), (N(TAIKO, [(.3, 45, .8, 100)], 1.4), .45, 0), kilau(.4, (98, 103, 107))], 2.4, .3, .65),
        "perahu-berangkat": jadi([(N(58, [(0, 41, 1.3, 70), (0, 48, 1.3, 64)], 2.2), .7, 0), (desir(1.8, 350, 1300, .5), .5, .6)], 2.8, .4, .55),
    }
    jeda = np.zeros((int(.9 * SR), 2)); semua = []; at = 0
    for i, (k, w) in enumerate(G.items(), 1):
        save(f"tambahan-{i}-{k}", w); print(f"{int(at)}s {i}. {k}"); semua += [w, jeda]; at += (len(w) + len(jeda)) / SR
    save("tambahan-SEMUA-berurutan", np.vstack(semua))


def gumam(n, banyak, keras=1.0):
    """Obrolan orang banyak dari kejauhan: suku kata tiruan (gergaji lewat dua pita vokal), tidak ada kata yang terbaca."""
    m = np.zeros((n, 2)); D = n / SR
    vok = [(700, 1200), (350, 2100), (450, 900), (500, 1700), (380, 1000)]
    for _ in range(banyak):
        at, f0, p, g = rng.uniform(0, D), rng.choice([rng.uniform(100, 150), rng.uniform(180, 250)]), rng.uniform(-.9, .9), rng.uniform(.3, 1)
        for _ in range(rng.integers(4, 12)):
            k = int(rng.uniform(.09, .2) * SR); f = f0 * rng.uniform(.9, 1.15); a, b = vok[rng.integers(5)]
            x = 2 * ((np.arange(k) * f / SR) % 1) - 1
            w = (pita(x, a * .85, a * 1.15) + .5 * pita(x, b * .9, b * 1.1)) * np.hanning(k)
            taruh(m, w, at, g, p); at += k / SR + rng.uniform(0, .05)
    m = sosfilt(butter(2, [180, 1900], "bp", fs=SR, output="sos"), m, axis=0); m = m * .5 + reverb(m, 1.6)
    return m / np.abs(m).max() * keras


def suasana2():
    """Suasana tempat baru, 30 detik, bisa diulang."""
    D = 30; n = (D + 2) * SR
    acak = lambda: (rng.uniform(0, D), rng.uniform(-.8, .8))
    def tempel(m, w, at, g): i = int(at * SR); k = min(len(w), n - i); m[i:i + k] += w[:k] * g
    # bandara: ruang besar, roda koper, pesawat jauh
    m = gumam(n, 40, .5) + angin(n, 70, 260, .3) * .25
    for _ in range(4):
        at, p = acak(); k = int(3 * SR); r = pita(rng.normal(0, 1, (k, 1)), 300, 1500)[:, 0]; t = np.arange(k) / SR
        taruh(m, r / np.abs(r).max() * (.5 + .5 * (np.sin(2 * np.pi * 9 * t) > .6)) * np.hanning(k), at, .1, p)
    k = 12 * SR; j = pita(rng.normal(0, 1, (k, 2)), 60, 500); m[10 * SR:10 * SR + k] += j / np.abs(j).max() * np.hanning(k)[:, None] * .35
    simpan("suasana-8-bandara", m, .28)
    # kota: lalu lintas dan orang lewat
    m = angin(n, 60, 380, .7, 7) * .5 + gumam(n, 18, .25)
    for _ in range(7):
        at = rng.uniform(0, D - 5); k = int(rng.uniform(3, 5) * SR); w = pita(rng.normal(0, 1, (k, 1)), 150, 1100)[:, 0]; w = w / np.abs(w).max() * np.hanning(k); g = np.linspace(0, 1, k)[:, None]; i = int(at * SR)
        m[i:i + k] += w[:, None] * (np.hstack([1 - g, g]) if rng.random() < .5 else np.hstack([g, 1 - g])) * .3
    simpan("suasana-9-kota", m, .26)
    # asakusa: ramai, bakiak kayu, lonceng angin, genta kuil jauh
    m = gumam(n, 70, .5) + angin(n, 200, 800) * .06
    for _ in range(9):
        at, p = acak(); w = nada(WOOD, [(i * .34, 57 + i % 2 * 3, .05, 70) for i in range(6)], 2.4) * np.array([1 - max(0, p), 1 + min(0, p)]); tempel(m, w, at, .1)
    for _ in range(6): tempel(m, nada(MUSICBOX, [(0, int(rng.choice((98, 100, 103))), 1, 60)], 1.8), rng.uniform(0, D), .06)
    tempel(m, reverb(nada(14, [(0, 43, 5, 90)], 7)), 14, .5)
    simpan("suasana-10-asakusa", m, .5)
    # akihabara: jalan ramai dan mesin arcade dari dalam toko
    m = gumam(n, 60, .5) + angin(n, 60, 380, .6, 7) * .3; e = np.zeros((n, 2))
    for _ in range(13):
        at, p = acak(); f = rng.choice([523, 659, 784, 1047])
        for i in range(rng.integers(3, 8)): kk = int(.07 * SR); taruh(e, np.sign(np.sin(2 * np.pi * f * rng.choice([1, 1.25, 1.5, 2]) * np.arange(kk) / SR)) * np.hanning(kk), at + i * .09, .05, p)
    m += sosfilt(butter(2, 2200, "lp", fs=SR, output="sos"), e, axis=0) + reverb(e) * .5
    simpan("suasana-11-akihabara", m, .28)
    # ramai: pasar, kedai ramen, kafe (obrolan dan piring)
    m = gumam(n, 45, .5)
    for _ in range(16): at, p = acak(); taruh(m, nada_env(rng.uniform(2600, 4800), .14, .001), at, rng.uniform(.02, .07), p)
    for _ in range(5): at, p = acak(); tempel(m, letup(1.8, 2500, 8000, 1.5), at, .05)
    simpan("suasana-12-ramai", m, .24)
    # air: onsen
    m = pita(rng.normal(0, 1, (n, 2)), 500, 3500); m = m / np.abs(m).max() * .22
    for _ in range(330): f = rng.uniform(350, 1100); k = rng.uniform(.03, .08); taruh(m, nada_env(np.linspace(f, f * 1.6, int(k * SR)), k, .003), rng.uniform(0, D + 1), rng.uniform(.05, .22), rng.uniform(-.7, .7))
    simpan("suasana-13-air", m + reverb(m) * .3, .24)

    # shibuya & shinjuku: lautan orang, mobil, sinyal penyeberangan "piyo" dari jauh
    m = gumam(n, 80, .5) + angin(n, 60, 380, .7, 7) * .4
    for at in (5, 6.1, 7.2, 8.3, 9.4, 20, 21.1, 22.2, 23.3):
        for j in range(2): kk = int(.11 * SR); taruh(m, nada_env(np.linspace(2100, 1500, kk), kk / SR), at + j * .16, .045, -.5 if at < 15 else .5)
    simpan("suasana-14-shibuya", m, .32)


def sfx4():
    """SFX tempat baru di Dunia."""
    N = nada; L = letup; SQUARE = 80
    def mesin_(secs, f0, f1):   # dengung mesin
        n = int(secs * SR); f = np.linspace(f0, f1, n); p = np.cumsum(f) / SR; x = 2 * (p % 1) - 1 + .6 * rng.normal(0, 1, n)
        x = pita(x, 60, 420) * np.minimum(1, np.arange(n) / SR / .3) * np.minimum(1, (n - np.arange(n)) / SR / .4); return np.repeat((x / np.abs(x).max())[:, None], 2, axis=1)
    def lewat(secs, lo, hi, geser=.55):   # benda besar lewat dari kiri ke kanan
        n = int(secs * SR); w = desir(secs, hi, lo, geser); g = np.linspace(0, 1, n)[:, None]; return w * np.hstack([1 - g * .8, .2 + g * .8])
    roda = L(2.2, 350, 1700, .2) * (.35 + .65 * (np.sin(2 * np.pi * 11 * np.arange(int(2.2 * SR)) / SR) > .5))[:, None] * np.hanning(int(2.2 * SR))[:, None]
    G = {
        "bus": jadi([(mesin_(1.7, 62, 34), .8, 0), (geseran(1900, 1500, .35), .05, 1.1), (L(.75, 1800, 9000, 3), .4, 1.5), (N(11, [(2.1, 84, .3, 84), (2.3, 79, .8, 84)], 3.4), .55, 0)], 3.4, .15, .55),
        "bandara": jadi([(N(11, [(i * .42, p, 1.6, 88) for i, p in enumerate((67, 72, 76, 79))], 4), 1, 0), (N(MUSICBOX, [(i * .42, p + 12, 1, 46) for i, p in enumerate((67, 72, 76, 79))], 4), .25, 0)], 4, .7, .5),
        "pesawat": jadi([(lewat(4.2, 120, 2600), 1, 0), (lewat(4.2, 60, 500), .8, .2)], 4.5, .35, .5),
        "monorel": jadi([(mesin_(2, 90, 240), .5, 0), (lewat(2, 500, 1800), .35, 0), (N(MARIMBA, [(1.7 + i * .16, p, .2, 88) for i, p in enumerate((79, 76, 72, 76))], 3), .8, 0)], 3.1, .3, .5),
        "taksi": jadi([(L(.12, 90, 900, 6), 1, 0), (N(TAIKO, [(0, 52, .2, 70)], .5), .4, 0), (N(SQUARE, [(.5, 65, .1, 70), (.5, 69, .1, 70), (.72, 65, .16, 70), (.72, 69, .16, 70)], 1.2), .3, 0)], 1.4, .2, .45),
        "koper": jadi([(roda, 1, 0), (L(.05, 300, 2500), .7, 2.1)], 2.5, .15, .4),
        "bel-sekolah": jadi([(N(14, [(i * .62, p, 1.4, 84) for i, p in enumerate((69, 65, 67, 60))] + [(2.9 + i * .62, p, 1.6, 84) for i, p in enumerate((60, 67, 69, 65))], 7.4), 1, 0)], 7.4, .5, .45),
        "omikuji": jadi([(N(WOOD, [(i * .09 + rng.uniform(-.015, .015), int(rng.integers(66, 78)), .04, int(rng.integers(60, 100))) for i in range(11)], 1.4), .8, 0), (N(WOOD, [(1.35, 82, .06, 110)], 1.8), 1, 0), (N(KOTO, [(1.6, 74, 1, 84), (1.7, 81, 1, 84)], 3), .7, 0)], 3, .3, .5),
        "becak": jadi([(N(9, [(i * .07, 96 + i % 2 * 3, .1, 90) for i in range(6)] + [(.7 + i * .07, 96 + i % 2 * 3, .1, 90) for i in range(6)], 1.8), 1, 0)], 1.9, .25, .4),
        "menara": jadi([(desir(2, 400, 2200, .7), .3, 0), (N(46, [(i * .11, p, 1.4, 70 + i * 3) for i, p in enumerate((55, 59, 62, 67, 71, 74, 79, 83, 86, 91))], 3), 1, 0), (N(MUSICBOX, [(1.15, 98, 1, 70)], 3), .35, 0)], 3, .5, .5),
        "angin": jadi([(desir(1.8, 300, 1100, .4), 1, 0), (desir(1.4, 900, 400, .5), .5, .5)], 2.2, .25, .4),
        "arkade": jadi([(N(SQUARE, [(i * .07, p, .06, 80) for i, p in enumerate((72, 76, 79, 84, 79, 84, 88))] + [(.55, 91, .3, 84)], 1.2), 1, 0)], 1.3, .2, .35),
        "kaleng": jadi([(N(MARIMBA, [(0, 84, .08, 80)], .3), .5, 0), (L(.05, 300, 2500), .6, .45), (L(.14, 120, 1500, 5), 1, .7), (N(9, [(.72, 79, .1, 60)], .9), .25, 0)], 1.2, .12, .5),
        "cipratan": jadi([(L(.5, 700, 5000, 5), .6, 0)] + [(geseran(f, f * 1.8, .07), .5, a) for f, a in ((420, .12), (620, .25), (510, .42), (760, .6))], 1.1, .3, .4),
        "lampu": jadi([(geseran(2100, 1500, .13), 1, i * .62 + d) for i in range(3) for d in (0, .18)], 1.9, .25, .3),
        "kereta": jadi([(N(MARIMBA, [(i * .17, p, .3, 88) for i, p in enumerate((72, 76, 79, 84, 83, 79, 81, 84))], 2), .8, 0), (L(.5, 1800, 8000, 3), .3, 1.6), (N(WOOD, [(1.95, 50, .1, 100)], .4), .7, 0), (mesin_(2.4, 60, 170), .5, 2)]
            + [(L(.09, 150, 1400, 6), .45, 2.7 + d) for d in (0, .14, .7, .84, 1.25, 1.39)], 4.6, .3, .5),
    }
    jeda = np.zeros((int(.8 * SR), 2)); semua = []; at = 0
    for i, (k, w) in enumerate(G.items(), 1):
        save(f"tempat-{i:02d}-{k}", w); print(f"{int(at // 60)}:{int(at % 60):02d} {i}. {k}"); semua += [w, jeda]; at += (len(w) + len(jeda)) / SR
    save("tempat-SEMUA-berurutan", np.vstack(semua))


if __name__ == "__main__":
    {"belajar": sfx, "dunia": sfx2, "tambahan": sfx3, "suasana": suasana, "tempat": sfx4, "suasana-tempat": suasana2}[sys.argv[1]]()
