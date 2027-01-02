"""Kisi langkah pemain -> js/dunia-langkah.js, dihitung dari model 3D (assets/dunia/3d) dan kisi siluet dari proses.py (kisi.json).
Yang menghalangi hanya bangunan besar, pagar/tembok, dan air; tiang, pohon, bangku, mesin minuman, mobil, dan perabot kecil boleh dilewati.
Mode atas: siluet bangunan besar tetap tertutup (karakter digambar di atas gambar). Mode 3D: hanya tapaknya, jadi jalan di belakang gedung terbuka.
Kisi baru hanya membuka petak, tidak pernah menutup yang tadinya terbuka.
python langkah.py [folder gambar periksa] [peta...]   (dengan nama peta: hanya gambar periksa)"""
import gzip
import json
import math
import os
import struct
import sys

import numpy as np
from scipy import ndimage as nd

AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
D3 = os.path.join(AKAR, "assets/dunia/3d")
GW, GH, E, DE = 200, 112, math.radians(33), 330
SE, CE = math.sin(E), math.cos(E)
NAMA = {"kerajaan": "sendagi", "miyako": "kota", "desa": "pasar"}   # sama dengan PETA_3D di dunia.js


def ke_persen(x, z, h=0):
    Y = -z
    k = DE / (DE + Y * CE - h * SE)
    return x * k / 1.6 + 50, 50 - (Y * SE + h * CE) * k / .9


def dari_persen(x, y):
    cx, cy = (x - 50) * 1.6, (50 - y) * .9
    t = -DE * SE / (cy * CE - DE * SE)
    return t * cx, -(-DE * CE + t * (cy * SE + DE * CE))


def buka(f):
    b = gzip.decompress(open(f, "rb").read())
    n = struct.unpack("<I", b[:4])[0]
    return json.loads(b[4:4 + n]), b, 4 + n


def jala(f):
    """titik (n x 3) dan segitiga dari berkas padat.py"""
    k, b, o = buka(f)
    n, m = k["titik"], k["segi"] * 3
    baca = lambda o, n, w: np.frombuffer(b, "u1", n * w, o).reshape(w, n).T.copy().view(f"<u{w}").ravel().astype(np.int64)
    P = []
    for i in range(3):
        d = baca(o + i * n * 2, n, 2)
        d = np.where(d & 1, -(d + 1) // 2, d // 2)
        v = np.cumsum(d) & 0xffff
        P.append(np.where(v > 32767, v - 65536, v))
    t = baca(o + n * 6 + n * 3 + n * 4, m, 4)
    baru = np.zeros(m, np.int64)
    puncak = 0
    for i, a in enumerate(t.tolist()):   # nomor titik = puncak - selisih
        baru[i] = puncak - a
        if a == 0:
            puncak += 1
    C = np.frombuffer(b, "u1", n * 4, o + n * 9).reshape(n, 4)
    daun = (C[:, 3] > 0) & (C[:, 3] < 76)   # tanda tumbuhan (lihat bahanPeta di main-mesin.js): semak dan tajuk boleh dilewati
    F = baru.reshape(-1, 3)
    return np.stack(P, 1) / k["skala"], F[~daun[F[:, 0]]], k


def contoh(A, B, C, langkah):
    """titik-titik yang menutupi tiap segitiga, dan nomor segitiganya"""
    p = np.maximum(np.maximum(np.linalg.norm(B - A, axis=1), np.linalg.norm(C - A, axis=1)), np.linalg.norm(C - B, axis=1))
    n = np.clip(np.ceil(p / langkah), 1, 500).astype(int)
    n = np.where(n > 4, 2 ** np.ceil(np.log2(n)).astype(int), n)
    for q in np.unique(n):
        i = np.where(n == q)[0]
        u, w = np.meshgrid(np.arange(q + 1), np.arange(q + 1))
        s = u + w <= q
        u, w = u[s] / q, w[s] / q
        for j in range(0, len(i), max(1, 4_000_000 // len(u))):
            k = i[j:j + max(1, 4_000_000 // len(u))]
            yield (A[k, None] + (B - A)[k, None] * u[None, :, None] + (C - A)[k, None] * w[None, :, None]).reshape(-1, 3), np.repeat(k, len(u))


def besar(m, satu, luas, panjang):
    """bagian peta m yang tergolong bangunan atau pagar: inti tebal yang luas, atau garis yang panjang; benda kecil yang menempel dilepas"""
    hasil = np.zeros_like(m)
    r = max(1, round(1 / satu))
    bola = np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r
    inti = nd.binary_opening(m, bola)
    L, n = nd.label(inti, np.ones((3, 3)))
    if n:
        a = nd.sum(inti, L, range(1, n + 1)) * satu ** 2
        inti = np.isin(L, np.where(a >= luas)[0] + 1)
    sisa = m & ~nd.binary_dilation(inti, iterations=max(1, round(.3 / satu)))
    rapat = nd.binary_closing(sisa, np.ones((3, 3)), iterations=2)   # tiang-tiang satu pagar dihitung menyatu
    L, n = nd.label(rapat, np.ones((3, 3)))
    for i, s in enumerate(nd.find_objects(L), 1):
        h, w = ((q.stop - q.start) * satu for q in s)
        if math.hypot(h, w) >= panjang:
            hasil[s] |= (L[s] == i) & rapat[s]
    return hasil | (inti & m)


TANGGA = json.loads(open(os.path.join(AKAR, "js/main-tangga.js"), encoding="utf-8").read().split("/*json*/")[1])


JEMBATAN = json.loads(open(os.path.join(AKAR, "js/main-tangga.js"), encoding="utf-8").read().split("/*jembatan*/")[1])


def buka_tangga(id):
    """petak jalan di tiap tangga dan tanjakan (tabel di js/main-tangga.js): [mode atas, mode 3D]"""
    atas, tiga = np.zeros((GH, GW), bool), np.zeros((GH, GW), bool)
    x, z = dari_persen(*np.meshgrid((np.arange(GW) + .5) / GW * 100, (np.arange(GH) + .5) / GH * 100))
    for t in TANGGA.get(id, []):
        utara, selatan = t["z"] - t.get("bordes", 1.3), t["z"] + (.3 + t["tapak"] * (t["anak"] - 1) if t["anak"] else t["tapak"])
        tiga |= (np.abs(x - t["x"]) < t["lebar"] / 2 - .3) & (z > utara - 3) & (z < selatan + 2)
        # mode atas: karakter berjalan di atas gambar, jadi yang dibuka permukaan anak tangga seperti terlihat di gambar
        for w in np.linspace(-1, 1, 25) * (t["lebar"] / 2 - .8):
            for q in np.linspace(utara - 3, selatan + 2, 400):
                if q <= t["z"]:
                    h = t["tinggi"]
                elif t["anak"]:
                    h = t["tinggi"] * max(0, 1 - max(0, math.ceil((q - t["z"] - .3) / t["tapak"] - 1e-6)) / t["anak"])
                else:
                    h = t["tinggi"] * max(0, min(1, (selatan - q) / t["tapak"]))
                a, b = ke_persen(t["x"] + w, q, h)
                atas[int(b / 100 * GH), int(a / 100 * GW)] = True
        # muka tebing di gambar: garis tegak dari kaki sampai tepi atas
        for w in np.linspace(-1, 1, 25) * (t["lebar"] / 2 - .8):
            for h in np.linspace(0, t["tinggi"], 60):
                a, b = ke_persen(t["x"] + w, t["z"], h)
                atas[int(b / 100 * GH), int(a / 100 * GW)] = True
    for x0, x1, z0, z1, _ in JEMBATAN.get(id, []):   # geladak di antara pagarnya, dengan kedua ujungnya: bibir jurang di bawahnya bukan halangan
        dek = (x > x0 - 2) & (x < x1 + 2) & (z > z0 + 1.2) & (z < z1 - 1.2)
        atas |= dek
        tiga |= dek
    return [atas, tiga]


def olah(id, lama, gambar=None):
    peta = NAMA.get(id, id)
    ruang = not os.path.exists(f"{D3}/{peta}.bin")
    P, F, k = jala(f"{D3}/{'r-' if ruang else ''}{peta}.bin")
    sk = .24 if ruang else .62 if id == "arena" else 1   # sama dengan skala pemain di dunia.js
    satu = .25 / sk
    X0, Z0, N = -110, -110, int(math.ceil(220 / satu))
    A, B, C = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]
    luas = np.linalg.norm(np.cross(B - A, C - A), axis=1)
    p = np.maximum(np.maximum(np.linalg.norm(B - A, axis=1), np.linalg.norm(C - A, axis=1)), np.linalg.norm(C - B, axis=1))
    tebal = luas / np.maximum(p, 1e-6)
    if ruang:
        tanah = lambda x, z: np.zeros_like(x)
        muka = tebing = np.zeros((GH, GW), bool)
        x, z = dari_persen(*np.meshgrid((np.arange(GW) + .5) / GW * 100, (np.arange(GH) + .5) / GH * 100))
        x0, x1, z0, z1, _ = k["ruang"]
        air = (x < x0 + .3) | (x > x1 - .3) | (z < z0 + .3) | (z > z1 - .3)   # di luar dinding
    else:
        kt, b, o = buka(f"{D3}/{peta}-tanah.bin")
        q = np.frombuffer(b, "<i2", kt["nx"] * kt["ny"] * 4, o).reshape(kt["ny"], kt["nx"], 4) / 64
        zs, xk = q[:, kt["nx"] // 2, 2], q[:, [0, -1], 0]

        def tanah(x, z):
            a = np.clip(np.searchsorted(zs, z) - 1, 0, kt["ny"] - 2)
            i = np.clip(np.round((x - xk[a, 0]) / (xk[a, 1] - xk[a, 0]) * (kt["nx"] - 1)), 0, kt["nx"] - 1).astype(int)
            return q[a, i, 1]
    badan, atas = np.zeros((N, N), bool), np.zeros((N, N), bool)
    sil = []
    lebar = tebal > .12
    for t, i in contoh(A, B, C, satu * .9):
        h = t[:, 1] - np.maximum(tanah(t[:, 0], t[:, 2]), -.3)
        x, z = ((t[:, 0] - X0) / satu).astype(int), ((t[:, 2] - Z0) / satu).astype(int)
        s = (x >= 0) & (z >= 0) & (x < N) & (z < N) & (h > .6 / sk)
        g = s & (h < 2.6 / sk)
        badan[z[g], x[g]] = True
        g = s & lebar[i]
        atas[z[g], x[g]] = True
        a, b_ = ke_persen(t[g, 0], t[g, 2], t[g, 1])
        sil.append((z[g] * N + x[g], a, b_))
    L, J = (5 / sk ** 2, 3.4 / sk) if ruang else (26 / sk ** 2, 10 / sk)   # luas bangunan dan panjang pagar terkecil yang menghalangi
    r = 2 if ruang else 1.7 / satu   # celah pintu ditutup dulu untuk menemukan bagian dalam gedung (berdinding tipis), lalu isinya dianggap padat
    rapat = nd.distance_transform_edt(~nd.binary_dilation(badan, iterations=1)) > r
    rapat = nd.distance_transform_edt(~rapat) >= r
    isi = nd.binary_fill_holes(rapat) & ~rapat & nd.binary_closing(atas, iterations=4)
    tapak = besar(badan | nd.binary_dilation(isi, iterations=3) & nd.binary_closing(atas, iterations=2), satu, L, J)
    tapak = nd.binary_fill_holes(nd.binary_closing(tapak, iterations=2)) & (nd.binary_dilation(atas) | badan)
    atap = besar(atas, satu, L, J)
    # tapak -> kisi persen
    s = 5
    gy, gx = np.mgrid[0:GH * s, 0:GW * s]
    x, z = dari_persen((gx + .5) / (GW * s) * 100, (gy + .5) / (GH * s) * 100)
    ix, iz = np.clip(((x - X0) / satu).astype(int), 0, N - 1), np.clip(((z - Z0) / satu).astype(int), 0, N - 1)
    kasar = lambda m: m.reshape(GH, s, GW, s).mean((1, 3))
    d3 = kasar(nd.binary_dilation(tapak)[iz, ix].astype(float)) > .25
    if not ruang:
        t = tanah(x.ravel(), z.ravel()).reshape(x.shape)
        naik = kasar(t)
        tebing = nd.maximum_filter(naik, 3) - nd.minimum_filter(naik, 3) > 1.3   # undakan & dinding tanah: lewat tangganya saja
        air = kasar((t < -.45).astype(float)) > .4 if id != "arena" else lama
        if id in ("ueno", "kebun"):   # kolam di balik daun pohon: gambarnya pohon, kakinya tetap air (tidak ada jembatan di atas air di peta ini)
            air = kasar((t < -.4).astype(float)) > .05   # tepinya curam: petak yang kena air sedikit pun sudah dalam
            lama = lama | air
        muka = np.zeros((GH, GW), bool)   # muka tebing di gambar: dari kakinya sampai tepi atasnya
        for a, b_ in zip(*np.where(tebing)):
            atasnya = ke_persen(*dari_persen((b_ + .5) / GW * 100, (a + .5) / GH * 100), naik[max(0, a - 2):a + 3, b_].max())[1]
            muka[max(0, int(atasnya / 100 * GH)):a + 1, b_] = True
    d2 = np.zeros((GH, GW), int)
    for no, a, b_ in sil:
        g = atap.ravel()[no] & (a >= 0) & (a < 100) & (b_ >= 0) & (b_ < 100)
        np.add.at(d2, ((b_[g] / 100 * GH).astype(int), (a[g] / 100 * GW).astype(int)), 1)
    d2 = nd.binary_closing(d2 > 0) | d3
    tetap = np.zeros_like(lama)
    if id == "haneda":
        tetap[:int(GH * .6)] = True   # apron pesawat
    hasil = []
    for m, tangga in zip((d2 | muka, d3 | nd.binary_dilation(tebing, iterations=2)), buka_tangga(id)):
        m = lama & (m | air | tetap) & ~tangga
        bagian, _ = nd.label(~m)   # kantong yang tidak tersambung ke jalan lama tetap tertutup
        m |= lama & ~np.isin(bagian, np.unique(bagian[~lama]))
        hasil.append(m)
    hasil[1] &= hasil[0]
    if gambar:
        from PIL import Image
        f = [g for g in (f"assets/dunia/sendagi/{id}{v}.webp" for v in ("-siang-kecil", "-semi-kecil", "-kecil", "")) if os.path.exists(os.path.join(AKAR, g))]
        im = np.asarray(Image.open(os.path.join(AKAR, f[0])).convert("RGB").resize((800, 448))).astype(float) if f else np.zeros((448, 800, 3))
        lap = []
        for m in hasil:
            k4, l4 = (np.repeat(np.repeat(v, 4, 0), 4, 1)[..., None] for v in (m, lama & ~m))
            lap.append(np.where(k4, im * .5 + np.array([255, 0, 0]) * .5, np.where(l4, im * .5 + np.array([0, 255, 60]) * .5, im)))
        Image.fromarray(np.concatenate(lap, 1).astype("u1")).save(os.path.join(gambar, id + ".png"))
    print(id, *(round(m.mean() * 100) for m in (lama, *hasil)), flush=True)
    return hasil


def rle(m):
    v = m.ravel()
    i = np.flatnonzero(np.diff(v)) + 1
    r = np.diff(np.concatenate([[0], i, [len(v)]]))
    b36 = lambda n: np.base_repr(n, 36).lower()
    return ("1" if v[0] else "0") + ",".join(b36(n) for n in r)


def kerja(a):
    try:
        return a[0], olah(*a)
    except FileNotFoundError as e:
        print(a[0], "dilewati:", e.filename)
        return a[0], None


if __name__ == "__main__":
    import multiprocessing
    KISI = json.load(open(os.path.join(AKAR, "tools/dunia-kyoto/kisi.json")))
    pakai, g = sys.argv[1] if len(sys.argv) > 1 else None, sys.argv[2:]
    antre = [(i, np.frombuffer(d.encode(), "u1").reshape(GH, GW) == 49, pakai) for i, d in KISI.items() if not g or i in g]
    with multiprocessing.get_context("fork").Pool(3) as kolam:
        jadi = {i: [rle(m) for m in h] for i, h in kolam.imap(kerja, antre, 1) if h}
    if not g:
        with open(os.path.join(AKAR, "js/dunia-langkah.js"), "w") as f:
            f.write("/* Dibuat otomatis oleh tools/dunia-kyoto/langkah.py dari model 3D. JANGAN diedit manual.\n * Petak yang menghalangi pemain [mode atas, mode 3D]: hanya bangunan besar, pagar, dan air. Panjang deret bergantian, basis 36, diawali nilai deret pertama. */\n")
            f.write("const W = 200, H = 112, L = " + json.dumps(jadi, separators=(",", ":")) + ";\n")
            f.write("""const urai = (s) => { const k = new Uint8Array(W * H); let v = +s[0], i = 0; for (const r of s.slice(1).split(",")) { const n = parseInt(r, 36); if (v) k.fill(1, i, i + n); i += n; v ^= 1; } return k; };
const kisi = (s) => { let k; return (x, y) => (k ??= urai(s))[Math.min(H - 1, Math.max(0, Math.floor(y / 100 * H + 1e-9))) * W + Math.min(W - 1, Math.max(0, Math.floor(x / 100 * W + 1e-9)))] === 1; };
/* LANGKAH[id](x, y, tiga): true = terhalang; tiga = mode 3D */
export const LANGKAH = Object.fromEntries(Object.entries(L).map(([id, [a, b]]) => { const p = kisi(a), q = kisi(b); return [id, (x, y, tiga) => (tiga ? q : p)(x, y)]; }));
""")
