"""Suara pelayanan maid café & komentar nilai karaoke -> assets/dunia/suara/<kunci>.mp3 (pelayan: もち子 喜び), <kunci>c|w.mp3 (pemain).
node tools/karaoke/kalimat.mjs | python3 tools/karaoke/maid.py      (VOICEVOX di port 50021, pip install pykakasi)
Klip yang sudah ada tidak ditimpa. Bacaan VOICEVOX yang berbeda dari furigana diganti kana."""
import json, os, re, subprocess, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dunia-kyoto"))
from cakap import KJ, R, bunyi, kana, kunci, minta

K = json.load(sys.stdin)
polos = lambda s: re.sub(rf"({KJ}+)\[[^\]]+\]", r"\1", s)
T = [(s, "", 79, 1.0) for s in K["m"]] + [(s, a, g, 1.0) for s in K["p"] for a, g in (("c", 11), ("w", 20))]


def buat(x):
    s, akhir, gaya, cepat = x
    f = os.path.join(R, "assets", "dunia", "suara", kunci(polos(s)) + akhir + ".mp3")
    if os.path.exists(f):
        return 0
    tanya = lambda t: json.loads(minta(f"/audio_query?speaker={gaya}&text={urllib.parse.quote(t)}"))
    q = tanya(polos(s)); beda = bunyi(kana(s)) != bunyi(re.sub(r"[_'/、？?]", "", q["kana"]))
    if beda:
        print("dibaca lewat kana:", s, "|", q["kana"]); q = tanya(kana(s))
    q.update(speedScale=cepat, prePhonemeLength=.05, postPhonemeLength=.12)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "pipe:0", "-af", "loudnorm=I=-18:TP=-2", "-ar", "24000", "-ac", "1", "-b:a", "40k", f], input=minta(f"/synthesis?speaker={gaya}", q), check=True)
    return 1


with ThreadPoolExecutor(2) as p:
    print(sum(p.map(buat, T)), "klip baru dari", len(T))
