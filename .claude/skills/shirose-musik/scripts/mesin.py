"""Render musik & SFX Shirose: gubahan sendiri + sampel FluidR3 GM (lisensi MIT). Dipakai oleh lagu.py dan sfx.py."""
import warnings; warnings.filterwarnings("ignore", message="Chunk")
import re, subprocess, sys, os
import numpy as np, mido
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
SF = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
OUT = os.environ.get("SHIROSE_OUT", "musik-out")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

PIANO, MUSICBOX, MARIMBA, NYLON, UPRIGHT, SLAP, SYNBASS, STRINGS, FLUTE, SHAKU, SAW, PAD, SHAMI, KOTO, TAIKO, WOOD = \
    0, 10, 12, 24, 32, 36, 38, 48, 73, 77, 81, 89, 106, 107, 116, 115
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
Q = {"": [0, 4, 7], "m": [0, 3, 7], "maj7": [0, 4, 7, 11], "m7": [0, 3, 7, 10], "7": [0, 4, 7, 10], "7sus": [0, 5, 7, 10], "add9": [0, 4, 7, 14]}


def midi(n):
    m = re.fullmatch(r"([A-G])(#|b)?(\d)", n)
    return 12 * (int(m[3]) + 1) + PC[m[1]] + {"#": 1, "b": -1, None: 0}[m[2]]


def mel(text):
    """'|' memisah birama, 'nada:durasi'; tiap birama harus 4 ketukan. -> [(ketukan, nada, durasi)]"""
    out = []
    for b, bar in enumerate(text.strip().split("|")):
        t = 0.0
        for x in bar.split():
            n, d = x.split(":")
            if n != "r":
                out.append((b * 4 + t, midi(n), float(d)))
            t += float(d)
        assert abs(t - 4) < 1e-6, f"birama {b + 1} = {t} ketukan: {bar}"
    return out


def chords(text):
    """'X,Y' = dua akor dalam satu birama. -> [(ketukan, durasi, akar, interval)]"""
    out = []
    for b, bar in enumerate(text.split()):
        cs = bar.split(",")
        for i, c in enumerate(cs):
            m = re.fullmatch(r"([A-G])(#|b)?(.*)", c)
            out.append((b * 4 + i * 4 / len(cs), 4 / len(cs), (PC[m[1]] + (m[2] == "#") - (m[2] == "b")) % 12, Q[m[3]]))
    return out


def voicing(root, iv, lo=55):
    """Nada akor dirapatkan ke jangkauan [lo, lo+12) supaya perpindahan akor halus."""
    return sorted(lo + (root + i - lo) % 12 for i in iv)


def shift(notes, beats, tr=0, vel=1.0):
    return [(t + beats, n + tr, d) for t, n, d in notes]


class Song:
    def __init__(self, bpm, bars, swing=0.0, human=0.008):
        self.bpm, self.bars, self.swing, self.human = bpm, bars, swing, human
        self.len = int(round(bars * 4 * 60 / bpm * SR))
        self.stems = []

    def add(self, prog, notes, gain, vel=80, pan=0.0, rev=0.25, lp=None, hp=None, drum=False, legato=0.95, accent=8):
        """notes: (ketukan, nada, durasi[, vel]). gain = dB relatif setelah stem disamakan tingkatnya."""
        spb = 60 / self.bpm
        ev = []
        for x in notes:
            t, n, d = x[:3]
            v = x[3] if len(x) > 3 else vel
            if self.swing and abs(t % 1 - 0.5) < 0.01:
                t += self.swing
            s = max(0, t * spb + rng.normal(0, self.human))
            vv = int(np.clip(v + rng.normal(0, 4) + (accent if t % 4 < 0.01 else 0), 1, 127))
            ev += [(s, 1, n, vv), (s + max(0.05, d * spb * legato), 0, n, 0)]
        self.stems.append(dict(wav=synth(prog, ev, self.len / SR + 5, drum), gain=gain, pan=pan, rev=rev, lp=lp, hp=hp))

    def mix(self, target, lp=None, noise=0.0):
        n = self.len
        dry = np.zeros((n + 5 * SR, 2)); wet = np.zeros_like(dry)
        for s in self.stems:
            w = np.zeros_like(dry); k = min(len(w), len(s["wav"])); w[:k] = s["wav"][:k]
            if s["hp"]: w = sosfilt(butter(2, s["hp"], "hp", fs=SR, output="sos"), w, axis=0)
            if s["lp"]: w = sosfilt(butter(2, s["lp"], "lp", fs=SR, output="sos"), w, axis=0)
            w *= 10 ** (s["gain"] / 20) / active_rms(w)
            w *= np.array([np.sqrt((1 - s["pan"]) / 2), np.sqrt((1 + s["pan"]) / 2)]) * np.sqrt(2)
            dry += w; wet += w * s["rev"]
        m = dry + reverb(wet)
        loop = m[:n].copy(); tail = m[n:]
        loop[:len(tail)] += tail                      # ekor gema dibungkus ke awal: lagu bisa diulang tanpa putus
        if lp: loop = sosfilt(butter(1, lp, "lp", fs=SR, output="sos"), loop, axis=0)
        if noise:
            h = sosfilt(butter(1, [300, 5000], "bp", fs=SR, output="sos"), rng.normal(0, 1, (n, 2)), axis=0)
            loop += h * noise * active_rms(loop)
        return master(loop, target)


def synth(prog, ev, secs, drum=False):
    mf = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); mf.tracks.append(tr)
    ch = 9 if drum else 0
    tr.append(mido.Message("program_change", program=prog, channel=ch))
    last = 0
    for s, on, n, v in sorted(ev, key=lambda e: (e[0], e[1])):
        k = int(round(s * 1920)); tr.append(mido.Message("note_on" if on else "note_off", note=int(n), velocity=v, channel=ch, time=k - last)); last = k
    tr.append(mido.Message("control_change", control=7, value=100, channel=ch, time=max(0, int(secs * 1920) - last)))
    base = f"{OUT}/_t{os.getpid()}"
    mf.save(base + ".mid")
    subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "0.5", "-r", str(SR), "-O", "float", "-T", "wav", "-F", base + ".wav", SF, base + ".mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    w = wavfile.read(base + ".wav")[1].astype(np.float64)
    os.remove(base + ".mid"); os.remove(base + ".wav")
    return w


def active_rms(w):
    f = w[: len(w) // 4410 * 4410].reshape(-1, 4410 * 2)
    r = np.sqrt((f ** 2).mean(axis=1)); r = r[r > r.max() * 0.05]
    return np.sqrt((r ** 2).mean()) + 1e-9


def reverb(x, secs=2.2):
    n = int(secs * SR); e = np.exp(-6.0 * np.arange(n) / n)[:, None]
    ir = rng.normal(0, 1, (n, 2)) * e
    ir = sosfilt(butter(1, [250, 4500], "bp", fs=SR, output="sos"), ir, axis=0)
    ir = np.vstack([np.zeros((int(0.018 * SR), 2)), ir]); ir /= np.sqrt((ir ** 2).sum(axis=0))
    return np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], axis=1)


def master(x, target):
    """Ratakan ke kekerasan target (dB RMS), puncak dilunakkan."""
    x = sosfilt(butter(2, 32, "hp", fs=SR, output="sos"), x, axis=0)
    x = x * 10 ** (target / 20) / active_rms(x)
    a = np.abs(x); th = 0.6
    return np.where(a > th, np.sign(x) * (th + (0.92 - th) * np.tanh((a - th) / (0.92 - th))), x)


def save(name, x):
    p = f"{OUT}/{name}"
    wavfile.write(p + ".wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", p + ".wav", "-b:a", "128k", p + ".mp3"], check=True)
    print(name, f"{len(x) / SR:.1f}s puncak={np.abs(x).max():.2f}")


def cek(nama, notes, ch):
    """Nada panjang di ketukan kuat yang berjarak setengah nada dari nada akor = kemungkinan sumbang."""
    for t, n, d in notes:
        c = next(c for c in reversed(ch) if c[0] <= t + 1e-6)
        s = {(c[2] + i) % 12 for i in c[3]}
        if d >= 1 and t % 1 == 0 and n % 12 not in s and (n - 1) % 12 in s:
            print(f"  cek {nama}: birama {int(t // 4) + 1} nada {n % 12} di atas akor {sorted(s)}")


def kit(bars, fills, gaya):
    d = []
    for b in range(bars):
        t = b * 4
        if gaya == "matsuri":
            d += [(t + k, 36, .3, 112) for k in range(4)] + [(t + k + .5, 46, .2, 66) for k in range(4)] + [(t + k, 39, .2, 88) for k in (1, 3)] + [(t + k, 38, .2, 92) for k in (1, 3)]
        else:
            d += [(t, 36, .3, 118), (t + 1, 38, .3, 112), (t + 2.5, 36, .3, 112), (t + 3, 38, .3, 114), (t + 1.75, 38, .2, 44), (t + 2.25, 38, .2, 40)]
            d += [(t + k * .5, 42, .2, 78 if k % 2 == 0 else 58) for k in range(8)]
        if b in fills: d += [(t + 3 + k * .25, (48, 47, 45, 43)[k], .2, 96 + k * 5) for k in range(4)]
        if b % 8 == 0: d += [(t, 49, 1, 96)]
    return d


def nada(prog, notes, secs, drum=False):
    ev = []
    for t, n, d, v in notes: ev += [(t, 1, n, v), (t + d, 0, n, 0)]
    w = synth(prog, ev, secs, drum); n = int(secs * SR); o = np.zeros((n, 2)); k = min(n, len(w)); o[:k] = w[:k]
    return o / (np.abs(o).max() + 1e-9)


def desir(secs, f0, f1, puncak=.35):
    """Desir kertas: derau dengan pita frekuensi yang bergeser f0 -> f1."""
    n = int(secs * SR); x = rng.normal(0, 1, n); o = np.zeros(n); env = np.zeros(n)
    k = int(n * puncak); env[:k] = np.linspace(0, 1, k) ** 2; env[k:] = np.linspace(1, 0, n - k) ** 3
    for i in range(8):
        f = f0 * (f1 / f0) ** (i / 7); w = np.clip(1 - np.abs(np.linspace(0, 7, n) - i), 0, 1)
        o += sosfilt(butter(1, [f * .6, f * 1.6], "bp", fs=SR, output="sos"), x) * w
    o *= env; return np.repeat((o / np.abs(o).max())[:, None], 2, axis=1)


def jadi(parts, secs, rev=.2, puncak=.7):
    n = int(secs * SR); m = np.zeros((n, 2))
    for w, g, at in parts:
        i = int(at * SR); k = min(len(w), n - i); m[i:i + k] += w[:k] * g
    m = m + reverb(m, 1.2) * rev
    f = int(.05 * SR); m[-f:] *= np.linspace(1, 0, f)[:, None]
    return m / np.abs(m).max() * puncak



def pita(x, lo, hi): return sosfilt(butter(2, [lo, hi], "bp", fs=SR, output="sos"), x, axis=0)
def bass_akar(r, lo): return lo + (r - lo) % 12

def loop_(x, f=2.0):
    """Lebur ujung ke awal supaya bisa diulang."""
    k = int(f * SR); r = np.sin(np.linspace(0, np.pi / 2, k))[:, None]; o = x[:-k].copy(); o[:k] = o[:k] * r + x[-k:] * r[::-1]; return o
def angin(n, lo, hi, dalam=.6, per=6):
    x = pita(rng.normal(0, 1, (n, 2)), lo, hi); t = np.arange(n) / SR
    g = 1 - dalam * (.5 + .5 * np.sin(2 * np.pi * t / per) * np.sin(2 * np.pi * t / (per * 1.7) + 1)); return x / np.abs(x).max() * g[:, None]
def nada_env(f, secs, a=.01):
    n = int(secs * SR); t = np.arange(n) / SR; e = np.minimum(1, t / a) * np.exp(-4 * t / secs) * np.minimum(1, (secs - t) / .005)
    return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, n)) / SR) * e
def taruh(m, w, at, g, pan):
    i = int(at * SR); k = min(len(w), len(m) - i)
    if k > 0: m[i:i + k] += w[:k, None] * g * np.array([1 - max(0, pan), 1 + min(0, pan)])


def simpan(nama, x, puncak):
    x = loop_(x); save(nama, x / np.abs(x).max() * puncak)


def letup(secs, lo, hi, tajam=5):
    n = int(secs * SR); x = pita(rng.normal(0, 1, (n, 2)), lo, hi) * np.exp(-tajam * np.arange(n) / n)[:, None]; x[: 60] *= np.linspace(0, 1, 60)[:, None]; return x / np.abs(x).max()
def geseran(f0, f1, secs): return np.repeat(nada_env(np.geomspace(f0, f1, int(secs * SR)), secs)[:, None], 2, axis=1)
