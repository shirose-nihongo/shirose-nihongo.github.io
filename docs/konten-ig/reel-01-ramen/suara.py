"""Musik + efek suara reel ramen, dikunci ke waktu adegan (T di adegan.js).
Pakai: SHIROSE_OUT=/folder/hasil python3 suara.py  [narasi.mp3]  -> musik.wav, sfx.wav, campur.wav"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.claude/skills/shirose-musik/scripts"))
from mesin import *

T = dict(hook=0, datang=5.4, tanya=7.55, jawab=12.0, maksud=14.05, kosong=18.75, ulang=21.7, benar=22.55, chashu=27.3, tutup=29.3, habis=33.2)
PIZZ, TERBISU = 45, 59
N, L = nada, letup


def musik():
    """Ketukan tiap bagian dipetakan ke detik, supaya birama jatuh di pergantian adegan."""
    A, C = "G Em C D G C D", "G Em C D G G"
    a = mel("D5:.5 G5:.5 B5:1 A5:.5 G5:.5 D5:1 | E5:.5 G5:.5 B5:1 A5:.5 G5:.5 E5:1 | E5:.5 G5:.5 C6:1 B5:.5 G5:.5 E5:1 | F#5:.5 A5:.5 D6:1 A5:1 r:1 | "
            "D5:.5 G5:.5 B5:1 A5:.5 G5:.5 D5:1 | E5:.5 G5:.5 C6:1 D6:.5 C6:.5 G5:1 | A5:.5 B5:.5 A5:.5 F#5:.5 D5:1 r:1")
    c = mel("G5:.5 B5:.5 D6:1 B5:.5 D6:.5 E6:1 | D6:.5 B5:.5 G5:1 E5:1 r:1 | E5:.5 G5:.5 C6:1 E6:1 C6:1 | D6:.5 C6:.5 A5:.5 F#5:.5 A5:1 D6:1 | G5:1 B5:.5 D6:.5 B5:1 D6:1 | G6:4")
    cek("a", a, chords(A)); cek("c", c, chords(C))
    ka, kc = (T["kosong"] - T["datang"]) / 28, .477
    det = lambda ns, t0, k: [(t0 + x[0] * k, x[1], x[2] * k, *x[3:]) for x in ns]
    s = Song(60, 8, human=.004); s.len = int(34 * SR)

    def iringan(ch, birama):
        bs, mr = [], []
        for t, d, r, iv in ch:
            lo = bass_akar(r, 31)
            bs += [(t + k, lo + o, .5, 88) for k, o in ((0, 0), (1, 7), (2, 0), (3, 7)) if k < d]
            mr += [(t + k + .5, n, .3, 64) for k in range(int(d)) for n in voicing(r, iv, 60)]
        dr = [(b * 4 + k, n, .3, v) for b in range(birama) for k, n, v in [(0, 36, 84), (2, 36, 78), (1, 39, 58), (3, 39, 64)] + [(q * .5, 70, 44 if q % 2 else 30) for q in range(8)]]
        tk = [(b * 4 + k, n, .3, v) for b in range(birama) for k, n, v in ((0, 48, 78), (1.5, 53, 50), (2.5, 48, 62), (3.5, 53, 48))]
        return bs, mr, dr, tk
    ba, bc = iringan(chords(A), 7), iringan(chords(C)[:5], 5)
    akhir = [(20, 36, .5, 100), (20, 49, 1.5, 64), (20, 39, .5, 80)]
    gab = lambda i: det(ba[i], T["datang"], ka) + det(bc[i], T["benar"], kc)
    # hook: jinjit pizzicato, lalu terompet "wah-wah" waktu chashu HILANG
    jinjit = [(i * .2875, n, .16, 92) for i, n in enumerate((55, 62, 58, 62, 57, 63, 60, 63, 55, 62, 58, 62))]
    wah = [(3.62, 74, .32, 96), (4.0, 73, .32, 92), (4.38, 72, .32, 90), (4.76, 71, .5, 96)]
    sambut = [(T["kosong"] + i * .11, n, .3, 92) for i, n in enumerate((67, 71, 74, 79, 83, 86))]  # ramen datang, lalu hening
    s.add(0, gab(2) + det(akhir, T["benar"], kc), -22, drum=True, rev=.15, accent=0)
    s.add(TAIKO, [(0, 43, .8, 112)] + gab(3) + det([(20, 43, 1, 116)], T["benar"], kc), -22, rev=.25, accent=0)
    s.add(UPRIGHT, gab(0) + det([(20, 31, 2, 96)], T["benar"], kc), -19, rev=.05, lp=1500, accent=0)
    s.add(MARIMBA, gab(1), -24, pan=.3, rev=.2, accent=0)
    s.add(PIZZ, jinjit, -17, rev=.25, accent=0)
    s.add(TERBISU, wah, -13, rev=.3, lp=5000, legato=1, accent=0)
    s.add(SHAMI, det(a, T["datang"], ka) + det(c, T["benar"], kc), -16.5, vel=92, pan=-.12, rev=.25, legato=1.1, hp=200, accent=0)
    s.add(KOTO, sambut + det([(20, n, 2, 90) for n in (55, 62, 67, 71, 74)], T["benar"], kc), -19, pan=.2, rev=.35, legato=1.4, accent=0)
    s.add(FLUTE, det(c, T["benar"], kc), -19, vel=84, pan=.1, rev=.35, accent=0)
    x = s.mix(-19)
    # hening total di "LHO... CHASHU-KU?!" sampai adegan yang benar
    i, j = int((T["kosong"] + 1.4) * SR), int((T["benar"] - .02) * SR); f = int(.12 * SR)
    x[i:i + f] *= np.linspace(1, 0, f)[:, None]; x[i + f:j] = 0
    return x


def desau(): return jadi([(desir(.3, 700, 3600, .5), 1, 0)], .4, .1, .30)
def plop(n=76): return jadi([(geseran(260 * 2 ** ((n - 76) / 12), 760 * 2 ** ((n - 76) / 12), .09), 1, 0)], .25, .08, .34)
def kilap(): return jadi([(N(MUSICBOX, [(i * .06, n, .9, 84) for i, n in enumerate((91, 95, 98, 103, 107))], 1.4), 1, 0)], 1.5, .4, .40)
def mundur():
    n = int(.8 * SR); t = np.arange(n) / SR
    f = np.geomspace(500, 1900, n) * (1 + .22 * np.sign(np.sin(2 * np.pi * 15 * t)))
    pita_ = np.repeat((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, (n / SR - t) / .05))[:, None], 2, axis=1)
    return jadi([(pita_, .5, 0), (desir(.8, 900, 6000, .7), .8, 0)], .84, .05, .34)


def daftar():
    """[(detik, nama, suara)]"""
    E = [(0, "gebrak", jadi([(N(TAIKO, [(0, 41, 1, 124)], 1.2), 1, 0), (N(WOOD, [(0, 76, .1, 110)], .3), .5, 0)], 1.3, .2, .6)), (1.5, "plop", plop()), (3.6, "plop", plop(70))]
    for a in ("datang", "tanya", "jawab", "maksud", "benar", "chashu", "tutup"): E.append((max(0, T[a] - .15), "desau", desau()))
    t = T["datang"]; E.append((t + .02, "lonceng toko", jadi([(N(MUSICBOX, [(0, 91, .4, 90), (.16, 86, .9, 86)], 1.4), 1, 0)], 1.6, .4, .34)))
    langkah = jadi([(L(.07, 180, 900), .8, 0), (N(WOOD, [(0, 55, .05, 60)], .15), .5, 0)], .2, .04, .28)
    E += [(t + .349 * k, "langkah", langkah) for k in range(1, 5)]
    E.append((t + 1.4, "yeay", jadi([(N(KOTO, [(i * .06, n, .6, 92) for i, n in enumerate((74, 79, 83, 86, 91))], 1.2), 1, 0), (N(MUSICBOX, [(.24, 98, .8, 80)], 1.2), .5, 0)], 1.3, .3, .44)))
    t = T["tanya"]; E += [(t + 1.25, "plop", plop(74))]
    t = T["jawab"]; E += [(t + 1.05, "plop", plop(79))]
    t = T["maksud"]
    E += [(t + .1, "benar", jadi([(N(MARIMBA, [(0, 79, .2, 92), (.08, 83, .2, 96), (.16, 86, .6, 104)], 1), 1, 0)], 1.1, .25, .46)),
          (t + 2.25, "salah", jadi([(N(MARIMBA, [(0, 58, .25, 96), (.16, 53, .5, 96)], .9), 1, 0), (N(SAW, [(0, 46, .13, 90), (.16, 41, .3, 90)], .7), .3, 0)], 1, .12, .5))]
    t = T["kosong"]
    E += [(t, "geser mangkuk", jadi([(desir(.36, 400, 1300, .6), 1, 0)], .42, .05, .34)), (t + .34, "taruh mangkuk", jadi([(N(WOOD, [(0, 60, .1, 110)], .3), 1, 0), (N(TAIKO, [(0, 55, .2, 80)], .4), .6, 0)], .5, .1, .5)),
          (t + 1.49, "KAGET", jadi([(N(SHAMI, [(0, 62, .5, 124), (0, 68, .5, 124), (0, 74, .5, 124)], 1.3), 1, 0), (N(TAIKO, [(0, 40, 1, 127)], 1.3), .9, 0), (N(STRINGS, [(0, 80, .7, 110), (0, 81, .7, 110)], 1.3), .4, 0)], 1.5, .35, .72))]
    E.append((T["ulang"], "mundur", mundur()))
    t = T["benar"]; E += [(t + 1.08, "plop", plop(79)), (t + 2.65, "lonceng benar", jadi([(N(MUSICBOX, [(0, 86, .2, 90), (.1, 91, .2, 96), (.2, 98, .9, 106)], 1.3), 1, 0)], 1.4, .35, .44))]
    # daging menyentuh mie: mulai .15 + i*.28, lama .55, sentuhan pertama di 60% lamanya (jatuh() di adegan.js)
    t = T["chashu"]; E += [(t + .15 + i * .28 + .33, "chashu jatuh", jadi([(L(.1, 150, 1600, 6), .7, 0), (N(TAIKO, [(0, 50 + i * 3, .3, 112)], .5), 1, 0)], .6, .1, .52)) for i in range(3)]
    E.append((t + 1.08, "kilap", kilap()))
    t = T["tutup"]; E += [(t + d, "plop", plop(n)) for d, n in ((.1, 74), (.5, 76), (1.25, 79))] + [(t + 2.1, "komentar", jadi([(N(MARIMBA, [(0, 86, .1, 96), (.09, 91, .5, 104)], .8), 1, 0)], .9, .2, .44))]
    return E


def tambal(x, n):
    o = np.zeros((n, 2)); k = min(n, len(x)); o[:k] = x[:k]; return o


if __name__ == "__main__":
    n = int(T["habis"] * SR); m = tambal(musik(), n)
    f = int(.35 * SR); m[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
    fx = np.zeros((n, 2))
    for t, nama, w in sorted(daftar(), key=lambda e: e[0]):
        i = int(t * SR); k = min(len(w), n - i); fx[i:i + k] += w[:k]; print(f"{t:5.2f} {nama}")
    campur = m * .85 + fx
    if len(sys.argv) > 1:  # narasi di depan, musik dan efek mengecil selama ada suara
        v = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-af", "highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
        assert len(v) < n, "narasi lebih panjang dari video"
        v = tambal(np.repeat(v[:, None], 2, axis=1), n); v *= 10 ** (-15 / 20) / active_rms(v)
        b = int(.02 * SR); ada = np.repeat([np.abs(v[i:i + b]).max() > .02 for i in range(0, n, b)], b)[:n].astype(float)
        lebar = int(.3 * SR); ada = (np.convolve(np.pad(ada, (lebar, lebar)), np.ones(lebar) / lebar, "same")[lebar:-lebar] * 1.6).clip(0, 1)[:, None]
        campur = v + m * .85 * (1 - .62 * ada) + fx * .9 * (1 - .4 * ada)
    for nm, x in (("musik", m), ("sfx", fx), ("campur", campur)):
        assert np.abs(x).max() > .1, nm
        wavfile.write(f"{OUT}/{nm}.wav", SR, (x / max(1, np.abs(x).max()) * 32767 * .97).astype(np.int16))
        print(nm, f"{len(x) / SR:.2f}s puncak={np.abs(x).max():.2f}")
