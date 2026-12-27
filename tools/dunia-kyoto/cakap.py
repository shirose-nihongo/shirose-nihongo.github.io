"""cakap.txt + cakap-suasana.txt -> js/dunia-cakap.js (furigana otomatis) dan klip suara assets/dunia/suara/ lewat VOICEVOX lokal (port 50021).
python3 cakap.py periksa   = bandingkan furigana dengan bacaan VOICEVOX, tampilkan yang berbeda
python3 cakap.py           = tulis js/dunia-cakap.js
python3 cakap.py suara     = buat klip yang belum ada
Butuh: pip install pykakasi, ffmpeg."""
import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import pykakasi

D = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(D, "..", "..")
E = "http://127.0.0.1:50021"
# suara standar (pilihan pemilik): semua cewek satu suara, cowok menurut umur. (gaya VOICEVOX, tinggi nada, kecepatan)
CEWEK, MUDA, DEWASA, TUA = (20, 0, 1.05), (11, 0, 1), (13, 0, .97), (53, 0, .95)   # もち子 / 玄野武宏 / 青山龍星 / 麒ヶ島宗麟
NPC_CEWEK = "penjahit penjaga-buku penata-rias pendeta sumire dokter serbaada shien yuna dewi fitri anggun citra laras bunga hana mei rika ayame kaede mio reina sakurako sakura nao emi tomoe".split()
NPC_UMUR = {**dict.fromkeys("haru lapakbuku guru".split(), TUA), **dict.fromkeys("raja pandai-besi gen takumi haruto daehyun ryu kazuki tsubasa".split(), DEWASA),
            **dict.fromkeys("juru-masak kasir barista kaito ren sota daichi daiki seiya hayate joon minho haneul seojun rei yuto taeyang jiro kenta".split(), MUDA)}
SUARA = {**dict.fromkeys(NPC_CEWEK, CEWEK), **NPC_UMUR}
CW = {"c": MUDA, "w": CEWEK, "c2": DEWASA, "c3": TUA}      # warga; c2/c3 = kalimat suasana untuk cowok dewasa / kakek
AKU = {"c": MUDA, "w": CEWEK}      # siswa
# bacaan yang salah di pykakasi; dipakai apa adanya
_BACA = open(os.path.join(D, "cakap-baca.txt"), encoding="utf-8").read().split()   # kata:bacaan; ! = VOICEVOX juga salah baca, jadi teks suaranya diganti kana
BACA = dict(x.lstrip("!").split(":") for x in _BACA)
UCAP = dict(x[1:].split(":") for x in _BACA if x[0] == "!")
KJ = r"[\u4e00-\u9fff々〇]"
kks = pykakasi.kakasi()


def kunci(s):
    h = 5381
    for c in s:
        h = ((h * 33) ^ ord(c)) & 0xffffffff
    a, o = "0123456789abcdefghijklmnopqrstuvwxyz", ""
    while h:
        h, r = divmod(h, 36)
        o = a[r] + o
    return o or "0"


def furi(s):
    out = []
    pola = "|".join(sorted(map(re.escape, BACA), key=len, reverse=True))
    for bag in re.split(f"({pola})", s) if pola else [s]:
        for q in ([{"orig": bag, "hira": BACA[bag]}] if bag in BACA else kks.convert(bag)):
            o, h = q["orig"], q["hira"]
            if not re.search(KJ, o):
                out.append(o)
                continue
            potong = re.findall(KJ + "+|[^\u4e00-\u9fff々〇]+", o)
            m = re.fullmatch("".join("(.+?)" if re.match(KJ, p) else re.escape("".join(chr(ord(c) - 96) if "ァ" <= c <= "ヶ" else c for c in p)) for p in potong), h)
            if not m:
                out.append(f"{o}[{h}]" if re.fullmatch(KJ + "+", o) else o + "??")
                continue
            g = iter(m.groups())
            out.append("".join(f"{p}[{next(g)}]" if re.match(KJ, p) else p for p in potong))
    return "".join(out)


def kana(s):
    return re.sub(KJ + r"+\[([^\]]+)\]", r"\1", s)


def bunyi(s):
    """dua ejaan dari bunyi yang sama -> tulisan yang sama"""
    s = "".join(chr(ord(c) + 96) if "ぁ" <= c <= "ゖ" else c for c in s)
    s = re.sub(r"[^ァ-ヶー]", "", s).translate(str.maketrans("ヲハヘヂヅ", "オワエジズ"))
    o = ""
    baris = {"ア": "アカサタナワマヤラガザダバパャァ", "イ": "イキシチニヒミリギジビピィ", "ウ": "ウクスツヌフムユルグズブプュゥ", "エ": "エケセテネメレゲゼデベペェ", "オ": "オコソトノホモヨロゴゾドボポョォ"}
    for c in s:
        v = next((k for k, b in baris.items() if o and o[-1] in b), "")
        o += v if c == "ー" else "オ" if c == "ウ" and v == "オ" else "エ" if c == "イ" and v == "エ" else c
    return o


def lafal(s):
    return re.sub("|".join(sorted(map(re.escape, UCAP), key=len, reverse=True)), lambda m: UCAP[m[0]], s)


def minta(jalan, isi=None):
    q = urllib.request.Request(E + jalan, json.dumps(isi).encode() if isi is not None else b"", {"content-type": "application/json"})
    return urllib.request.urlopen(q, timeout=120).read()


def baca_naskah():
    cakap, suasana = {}, {}
    for b in open(os.path.join(D, "cakap.txt"), encoding="utf-8"):
        b = b.strip()
        if not b or b[0] == "#":
            continue
        if b[0] == "@":
            kini = cakap[b[1:]] = []
            continue
        jp, arti = b[2:].split(" = ")
        if b[0] == "S":
            kini.append([jp, arti, []])
        elif b[0] == "J":
            kini[-1][2].append([jp, arti])
        else:
            kini[-1][2][-1] += [jp, arti]
    for b in open(os.path.join(D, "cakap-suasana.txt"), encoding="utf-8"):
        b = b.strip()
        if not b or b[0] == "#":
            continue
        if b[0] == "~":
            kini = suasana.setdefault(b[1:], [])
            continue
        kini.append(b.split(" = "))
    for n, t in cakap.items():
        assert n in SUARA and len(t) == 2 and all(len(x[2]) == 2 and all(len(j) == 4 for j in x[2]) for x in t), n
    return cakap, suasana


def tugas(cakap, suasana):
    t = {}
    for n, topik in cakap.items():
        for i, (s, _, jawab) in enumerate(topik):
            t[f"n-{n}-{i}"] = (s, SUARA[n])
            for k, (j, _, b, _) in enumerate(jawab):
                t[f"n-{n}-{i}{'ab'[k]}"] = (b, SUARA[n])
                for v in "cw":
                    t[f"{kunci(j)}-{v}"] = (j, AKU[v])
    for k, baris in suasana.items():
        for jp, _ in baris:
            siapa = k.split(":")[1] if k.startswith("skrip") else "cw"
            for v in "cw" if siapa == "aku" else [*siapa, *(["c2", "c3"] if "c" in siapa else [])]:
                t[f"{kunci(jp)}-{v}"] = (jp, (AKU if siapa == "aku" else CW)[v])
    # sapaan NPC (UCAPAN di dunia-kalimat.js). Pengumuman bus (u-bus-*) rekaman ElevenLabs: tidak disentuh.
    for i, jp, sv in re.findall(r'\["([^"]+)", "([^"]+)", "([cw]+)"\]', open(os.path.join(R, "js", "dunia-kalimat.js"), encoding="utf-8").read().split("export const UCAPAN")[1].split("\n];")[0]):
        if not i.startswith("bus-"):
            for v in sv:
                t[f"u-{i}-{v}" if len(sv) > 1 else f"u-{i}"] = (jp, CW[v])
    benda = os.environ.get("BENDA")   # json [kalimat berfurigana, ...]: contoh kalimat kartu benda dan titik info
    for jp in json.load(open(benda)) if benda else []:
        t.setdefault(kunci(re.sub(r"\[[^\]]*\]", "", jp)), (kana(jp), CEWEK))
    return t


if __name__ == "__main__":
    cakap, suasana = baca_naskah()
    mode = sys.argv[1] if len(sys.argv) > 1 else ""
    if mode == "periksa":
        semua = sorted({jp for jp, _ in tugas(cakap, suasana).values()})
        def satu(s):
            q = json.loads(minta(f"/audio_query?speaker=11&text={urllib.parse.quote(lafal(s))}"))
            f = furi(s)
            return s, f, bunyi(kana(f)), bunyi(re.sub(r"[_'/、？?]", "", q["kana"]))
        with ThreadPoolExecutor(4) as p:
            for s, f, a, b in p.map(satu, semua):
                if a != b or "??" in f:
                    print(f, "|", a, "|", b)
    elif mode == "suara":
        folder = os.path.join(R, "assets", "dunia", "suara")
        def buat(x):
            nama, (teks, (gaya, nada, cepat)) = x
            f = os.path.join(folder, nama + ".mp3")
            if os.path.exists(f):
                return 0
            q = json.loads(minta(f"/audio_query?speaker={gaya}&text={urllib.parse.quote(lafal(teks))}"))
            q.update(pitchScale=nada, speedScale=cepat, prePhonemeLength=.05, postPhonemeLength=.12)
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "pipe:0", "-af", "loudnorm=I=-18:TP=-2", "-ar", "24000", "-ac", "1", "-b:a", "40k", f], input=minta(f"/synthesis?speaker={gaya}", q), check=True)
            return 1
        t = tugas(cakap, suasana)
        with ThreadPoolExecutor(2) as p:
            print(sum(p.map(buat, t.items())), "klip baru dari", len(t))
    else:
        c = {n: [[furi(s), a, [[furi(j), ja, furi(b), ba] for j, ja, b, ba in jw]] for s, a, jw in t] for n, t in cakap.items()}
        s = {k: [[furi(j), a] for j, a in b] for k, b in suasana.items() if not k.startswith("skrip")}
        skrip = {jp: [furi(jp), a] for k, b in suasana.items() if k.startswith("skrip") for jp, a in b}
        rapi = lambda o: "{\n" + ",\n".join(f"  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False, separators=(',', ':'))}" for k, v in o.items()) + "\n}"
        with open(os.path.join(R, "js", "dunia-cakap.js"), "w", encoding="utf-8") as f:
            f.write("/* DIBUAT OTOMATIS oleh tools/dunia-kyoto/cakap.py dari cakap.txt & cakap-suasana.txt. Jangan diedit di sini.\n"
                    " * CAKAP[npc] = 2 topik: [kalimat NPC, arti, [[jawaban siswa, arti, tanggapan NPC, arti] x2]]; klip: n-<npc>-<topik>[a|b].mp3\n"
                    " * SUASANA[musim|jam|tempat] = ucapan spontan; SKRIP[kalimat] = [berfurigana, arti]; klip: <kunci>-<c|w>.mp3 */\n"
                    f"export const CAKAP = {rapi(c)};\nexport const SUASANA = {rapi(s)};\nexport const SKRIP = {rapi(skrip)};\n")
        print(len(c), "NPC,", sum(map(len, s.values())), "ucapan,", len(skrip), "naskah")
