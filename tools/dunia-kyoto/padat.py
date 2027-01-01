"""Susunan .bin model 3D: isinya disimpan sebagai selisih antar titik per bidang byte sebelum gzip, ±45% dari ukuran biasa tanpa mengubah satu angka pun. Pembacanya geometri() di js/main-mesin.js.
python padat.py <hasil> <file.bin...>   memadatkan file lama"""
import gzip
import json
import os
import struct
import sys

import numpy as np


def bidang(a, w):
    return np.frombuffer(a.astype(f"<u{w}").tobytes(), "u1").reshape(-1, w).T.tobytes()


def padatkan(kep, P, N, C, idx):
    """kep = kamus kepala; P int16 n x 3, N int8 n x 3, C uint8 n x 4, idx nomor titik yang urutannya menurut pemakaian pertama"""
    d = lambda a: np.diff(a.astype(int), axis=0, prepend=np.zeros((1, a.shape[1]), int))
    p = d(P)
    p = np.where(p >= 0, p * 2, -p * 2 - 1) & 0x1ffff
    assert p.max() < 65536   # selisih muat 16 bit
    puncak = np.concatenate([[0], np.maximum.accumulate(idx)[:-1] + 1])
    assert (idx <= puncak).all()
    k = json.dumps({**kep, "v": 2}).encode()
    k += b" " * (-len(k) % 4)
    isi = b"".join(bidang(p[:, i], 2) for i in range(3)) + (d(N) & 255).astype("u1").T.tobytes() + C.astype("u1").tobytes() + bidang(puncak - idx, 4)
    return gzip.compress(struct.pack("<I", len(k)) + k + isi, 9, mtime=0)


if __name__ == "__main__":
    for f in sys.argv[2:]:
        b = gzip.decompress(open(f, "rb").read())
        h = struct.unpack("<I", b[:4])[0]
        k = json.loads(b[4:4 + h])
        if k.get("v") == 2:
            continue
        n, s, o = k["titik"], k["segi"], 4 + h
        P, N = np.frombuffer(b, "<i2", n * 4, o).reshape(n, 4)[:, :3], np.frombuffer(b, "i1", n * 4, o + n * 8).reshape(n, 4)[:, :3]
        C, I = np.frombuffer(b, "u1", n * 4, o + n * 12).reshape(n, 4), np.frombuffer(b, "<u4", s * 3, o + n * 16).astype(int)
        with open(os.path.join(sys.argv[1], os.path.basename(f)), "wb") as g:
            g.write(padatkan(k, P, N, C, I))
