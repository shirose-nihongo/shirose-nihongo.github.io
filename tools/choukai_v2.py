#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Migrasi sekali jalan: Choukai JLPT (N5-N1) -> suara standar + nama MP3 baru (.v2).
Mengganti no7/nana/kurita, dan menambah ".v2" pada path audio. Aman dijalankan ulang."""
import json, glob, os, sys, re
sys.path.insert(0, os.path.dirname(__file__))
from choukai_build import fix_voices, AUDIO_VER
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def ver(p): return p if not p or p.endswith(AUDIO_VER + ".mp3") else re.sub(r"(\.v\d+)?\.mp3$", AUDIO_VER + ".mp3", p)
n = 0
for f in sorted(glob.glob(f"{ROOT}/choukai/jlpt-n?.json") + glob.glob(f"{ROOT}/choukai/paket/n?-p*.json")):
    d = json.load(open(f, encoding="utf-8"))
    if "sections" not in d: continue
    if any("/jft/" in (s.get("instrAudio") or "") for s in d["sections"]): continue
    for s in d["sections"]:
        s["instrAudio"] = ver(s.get("instrAudio"))
        for it in s["items"]:
            it["voices"] = fix_voices(it["id"], it["voices"]); it["audio"] = ver(it["audio"]); n += 1
    json.dump(d, open(f, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("soal dimigrasi:", n)
