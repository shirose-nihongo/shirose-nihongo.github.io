"""Lagu karaoke Dunia: not & lirik (tools/karaoke/lagu/*.abc) -> js/lagu-karaoke.js + assets/dunia/karaoke/<id>-{w,c,i}.mp3
w = vokal cewek, c = vokal cowok (VOICEVOX, mode nyanyi), i = iringan (FluidSynth). Ketiganya memakai garis waktu yang sama, jadi not ke-n bisa dipotong dari vokalnya.
Hanya lagu domain publik (pencipta wafat sebelum 1968). Lagu pop berhak cipta jangan dimasukkan tanpa lisensi JASRAC/NexTone dan pemilik lagunya.
ABC: github.com/c1t0d0s0/music-abc (CC0 1.0).
Butuh: VOICEVOX engine di port 50021, pip install numpy mido, apt install fluidsynth fluid-soundfont-gm ffmpeg.
python3 tools/karaoke/buat.py [id ...]"""
import io, json, os, re, subprocess, sys, tempfile, urllib.request, wave
from concurrent.futures import ThreadPoolExecutor

import mido
import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(D, "..", "..")
OUT = os.path.join(R, "assets/dunia/karaoke")
E = "http://127.0.0.1:50021"
SF = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
SR, FPS = 24000, 93.75
VOKAL = {"w": (3020, 0), "c": (3011, -12)}   # もち子, 玄野武宏 (satu oktaf lebih rendah); notnya dibaca 波音リツ (6000)

# id: judul, romaji, arti, pencipta, tahun, bpm, warna layar (atas, bawah), alat iringan (petikan, guru lagu), akor per birama, baris lirik [jumlah suku kata, tulisan, romaji, arti], tambahan
LAGU = {
    "sakura-sakura": dict(jp="さくらさくら", nama="Sakura Sakura", ket="lagu rakyat zaman Edo", bpm=88, warna=["#ffd9ea", "#ff9ec4"], ikon="🌸", alat=(107, 77),
        akor="Am|Am|Am|F|Am|E5|Am|F|Am|E5|Am|Am|Dm|Am",
        baris=[(6, "さくら さくら", "sakura sakura", "Sakura, oh sakura"), (7, "弥生[やよい]の空[そら]は", "yayoi no sora wa", "Di langit bulan Maret"), (7, "見渡[みわた]す限[かぎ]り", "miwatasu kagiri", "Sejauh mata memandang"), (7, "霞[かすみ]か雲[くも]か", "kasumi ka kumo ka", "Kabut, ataukah awan?"), (7, "匂[にお]いぞ出[い]ずる", "nioi zo izuru", "Wanginya semerbak"), (6, "いざや いざや", "iza ya iza ya", "Ayo, ayo"), (5, "見[み]に行[ゆ]かん", "mi ni yukan", "Mari kita lihat")]),
    "furusato": dict(jp="ふるさと", nama="Furusato", ket="kampung halaman · 1914", bpm=92, warna=["#cfeec9", "#7fc8f0"], ikon="🏞️", alat=(24, 73),
        akor="F|C7|F|C|Bb|F|C7|F|C|F|Bb|F|F|Bb|C7|F",
        baris=[(10, "うさぎ追[お]いしかの山[やま]", "usagi oishi kano yama", "Gunung tempatku mengejar kelinci"), (10, "小鮒[こぶな]釣[つ]りしかの川[かわ]", "kobuna tsurishi kano kawa", "Sungai tempatku memancing ikan kecil"), (10, "夢[ゆめ]は今[いま]もめぐりて", "yume wa ima mo megurite", "Kini pun masih hadir dalam mimpi"), (10, "忘[わす]れがたきふるさと", "wasuregataki furusato", "Kampung halaman yang tak terlupakan")]),
    "akatombo": dict(jp="赤[あか]とんぼ", nama="Akatombo", ket="capung merah · 1927", bpm=66, warna=["#ffcf9a", "#f0705a"], ikon="🌇", alat=(0, 73),
        akor="F F C|F Bb F|Bb Bbm C|F|Dm A F|Bb F Gm|F C7 C7|F",
        baris=[(8, "夕焼[ゆうや]け小焼[こや]けの", "yūyake koyake no", "Langit senja merah merona"), (5, "赤[あか]とんぼ", "akatombo", "Capung merah"), (8, "負[お]われて見[み]たのは", "owarete mita no wa", "Kulihat waktu digendong di punggung"), (5, "いつの日[ひ]か", "itsu no hi ka", "Kapankah hari itu?")]),
    "haru-no-ogawa": dict(jp="春[はる]の小川[おがわ]", nama="Haru no Ogawa", ket="sungai kecil musim semi · 1912", bpm=112, warna=["#d8f5c8", "#8fd8f0"], ikon="🌼", alat=(24, 73),
        akor="C|C|F C|G C|C|C|F C|G C|G|Am G|F G|C|C|C|F C|G C",
        baris=[(7, "春[はる]の小川[おがわ]は", "haru no ogawa wa", "Sungai kecil di musim semi"), (7, "さらさら流[なが]る", "sarasara nagaru", "Mengalir gemericik"), (7, "岸[きし]のすみれや", "kishi no sumire ya", "Bunga violet di tepinya"), (7, "れんげの花[はな]に", "renge no hana ni", "Dan bunga renge"), (7, "匂[にお]いめでたく", "nioi medetaku", "Harumlah baumu"), (7, "色[いろ]うつくしく", "iro utsukushiku", "Indahlah warnamu"), (7, "咲[さ]けよ咲[さ]けよと", "sake yo sake yo to", "\"Mekarlah, mekarlah\""), (7, "ささやくごとく", "sasayaku gotoku", "Seolah ia berbisik")]),
    "chatsumi": dict(jp="茶摘[ちゃつ]み", nama="Chatsumi", ket="memetik teh · 1912", bpm=126, warna=["#dff3a8", "#62b060"], ikon="🍵", alat=(106, 77),
        akor="G|G|G|D|G|G|Em|Em D|G|G|G|D|G|Am Em|D|G",
        baris=[(7, "夏[なつ]も近[ちか]づく", "natsu mo chikazuku", "Musim panas pun mendekat"), (7, "八十八夜[はちじゅうはちや]", "hachijūhachiya", "Malam ke-88"), (7, "野[の]にも山[やま]にも", "no ni mo yama ni mo", "Di ladang dan di gunung"), (7, "若葉[わかば]が茂[しげ]る", "wakaba ga shigeru", "Daun muda tumbuh lebat"), (7, "あれに見[み]えるは", "are ni mieru wa", "Yang terlihat di sana itu"), (7, "茶摘[ちゃつ]みじゃないか", "chatsumi ja nai ka", "Bukankah pemetik teh?"), (7, "茜[あかね]だすきに", "akane dasuki ni", "Bertali selempang merah"), (5, "菅[すげ]の笠[かさ]", "suge no kasa", "Dan bercaping jerami")]),
    "hotaru-no-hikari": dict(jp="蛍[ほたる]の光[ひかり]", nama="Hotaru no Hikari", ket="cahaya kunang-kunang · 1881", bpm=100, warna=["#26386e", "#4f8a6a"], ikon="🎓", alat=(0, 48),
        akor="F|C7|F|Bb|F|C7|Bb C7|F|F|C7|F|Bb|F|C7|Bb C7|F",
        baris=[(7, "蛍[ほたる]の光[ひかり]", "hotaru no hikari", "Cahaya kunang-kunang"), (5, "窓[まど]の雪[ゆき]", "mado no yuki", "Salju di jendela"), (7, "書[ふみ]読[よ]む月日[つきひ]", "fumi yomu tsukihi", "Hari-hari membaca buku"), (5, "重[かさ]ねつつ", "kasanetsutsu", "Silih berganti"), (7, "いつしか年[とし]も", "itsushika toshi mo", "Tanpa terasa, tahun pun"), (5, "過[す]ぎの戸[と]を", "sugi no to o", "Berlalu sudah"), (7, "開[あ]けてぞ今朝[けさ]は", "akete zo kesa wa", "Pagi ini kubuka pintu"), (5, "別[わか]れゆく", "wakareyuku", "Dan kita berpisah")]),
    "hana": dict(jp="花[はな]", nama="Hana (Haru no Urara no)", ket="musim semi di Sungai Sumida · 1900", bpm=66, warna=["#ffe3ee", "#9fd0ff"], ikon="🛶", alat=(0, 73), birama=(5, 20),
        akor="G|C G|G|D|G|C G|D|G|G|D|G A|D|G|C G|D|G",
        baris=[(7, "春[はる]のうららの", "haru no urara no", "Musim semi yang cerah"), (5, "隅田川[すみだがわ]", "Sumidagawa", "Di Sungai Sumida"), (7, "上[のぼ]り下[くだ]りの", "nobori kudari no", "Hilir mudik"), (5, "船人[ふなびと]が", "funabito ga", "Para pendayung perahu"), (7, "櫂[かい]のしずくも", "kai no shizuku mo", "Percik air dayungnya"), (5, "花[はな]と散[ち]る", "hana to chiru", "Berhamburan bagai bunga"), (7, "眺[なが]めを何[なに]に", "nagame o nani ni", "Pemandangan ini, dengan apa"), (5, "たとうべき", "tatōbeki", "Harus diibaratkan?")]),
    "kojo-no-tsuki": dict(jp="荒城[こうじょう]の月[つき]", nama="Kōjō no Tsuki", ket="bulan di reruntuhan kastel · 1901", bpm=84, warna=["#1c2450", "#5a5f9a"], ikon="🌕", alat=(107, 77),
        akor="Dm Dm Dm A|Dm A Dm Dm|Gm Gm Dm A|A|Dm Dm Dm A|Dm A Dm Dm|Gm A|Dm|F F C Dm|Gm Dm|Gm Dm A A|A|Dm Dm Dm A|Dm A Dm Dm|Gm A|Dm",
        baris=[(7, "春[はる]高楼[こうろう]の", "haru kōrō no", "Musim semi, di menara tinggi"), (5, "花[はな]の宴[えん]", "hana no en", "Pesta di bawah bunga"), (7, "巡[めぐ]る盃[さかずき]", "meguru sakazuki", "Cawan berkeliling"), (5, "影[かげ]さして", "kage sashite", "Memantulkan cahaya bulan"), (7, "千代[ちよ]の松[まつ]が枝[え]", "chiyo no matsu ga e", "Dahan pinus seribu tahun"), (5, "分[わ]け出[い]でし", "wake ideshi", "Yang ditembus sinarnya"), (7, "昔[むかし]の光[ひかり]", "mukashi no hikari", "Cahaya masa lalu itu"), (5, "今[いま]いずこ", "ima izuko", "Kini ada di mana?")]),
}
TANGGA = {"C": 60, "D": 62, "E": 64, "F": 65, "G": 67, "A": 69, "B": 71}
KUNCI = {"C": "", "Am": "", "F": "B", "Dm": "B", "G": "^F"}
VOK = {**{k: "ア" for k in "あかさたなはまやらわがざだばぱゃ"}, **{k: "イ" for k in "いきしちにひみりぎじぢびぴ"}, **{k: "ウ" for k in "うくすつぬふむゆるぐずづぶぷゅ"}, **{k: "エ" for k in "えけせてねへめれげぜでべぺ"}, **{k: "オ" for k in "おこそとのほもよろをごぞどぼぽょ"}, "ん": "ン"}


def frekuensi(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def baca(id, L):
    """abc -> [[ketukan mulai, lama, midi, suku kata, sambungan?]], ketukan per birama, ketukan sebelum birama pertama"""
    t = open(os.path.join(D, "lagu", id + ".abc"), encoding="utf-8").read().split("\n")
    kep = dict(x.split(":", 1) for x in t if re.match(r"[MLK]:", x))
    a, b = map(int, kep["M"].split("/")); pj = 4 * eval(kep["L"]); per = a * 4 / b; k = KUNCI[kep["K"].strip()]
    v1 = any(x.startswith("[V:V1]") for x in t); nada, kata = [], []; baris = None
    for x in t:
        if re.match(r"[A-Z]:|%", x) or not x:
            continue
        if x.startswith("w:"):
            if baris is not None:
                kata.append(x[2:].split()); baris = None   # bait pertama saja
            continue
        if v1:
            if not x.startswith("[V:V1]"):
                baris = baris if not x.startswith("[V:") else baris; continue
            x = x[6:]
        nada.append(x); baris = x
        if re.sub(r"[z\d |\]]", "", x) == "":
            kata.append([]); baris = None
    w = [s for l in kata for s in l]; not_, now, bir, mulai = [], 0., 0, 0
    for x in nada:
        for m in re.finditer(r"(\^?)([A-Ga-gz])(,*)('*)(\d*)(/?)(\d*)|(\|)", re.sub(r'"[^"]*"|![^!]*!', "", x)):
            ac, n, tu, na, k1, g, k2, bar = m.groups()
            if bar:
                bir += 1; continue
            l = (int(k1) if k1 else 1) / ((int(k2) if k2 else 2) if g else 1) * pj
            if n != "z":
                p = TANGGA[n.upper()] + (12 if n.islower() else 0) - 12 * len(tu) + 12 * len(na)
                if ac or (k == "^F" and n.upper() == "F"):
                    p += 1
                if k == "B" and n.upper() == "B":
                    p -= 1
                s = w.pop(0); not_.append([now, l, p, s, bir])
            now += l
    if L.get("birama"):
        a, b = L["birama"]; not_ = [n for n in not_ if a <= n[4] + 1 <= b]; w = []; z = (a - 1) * per
        not_ = [[n[0] - z] + n[1:] for n in not_]
    assert not w, (id, w)
    jb = len(L["akor"].split("|")); total = not_[-1][0] + not_[-1][1]; angkat = 1 if id == "hotaru-no-hikari" else 0
    assert angkat or total <= jb * per + .01, (id, total, jb * per)
    return not_, per, angkat


AKOR = {"": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "5": (0, 7, 12)}


def iringan(id, L, N, per, angkat, awal, jalur):
    """gitar/koto/piano memetik akor, bas, gesek lembut, perkusi ringan, dan guru lagu pelan"""
    m = mido.MidiFile(ticks_per_beat=480); ev = []; petik, guru = L["alat"]; spb = 60 / L["bpm"]
    for ch, pr, vol, pan in [(0, petik, 96, 44), (1, 32, 92, 64), (2, 48, 50, 84), (3, guru, 62, 64)]:
        ev += [(0, 0, mido.Message("program_change", channel=ch, program=pr)), (0, 0, mido.Message("control_change", channel=ch, control=7, value=vol)), (0, 0, mido.Message("control_change", channel=ch, control=10, value=pan)), (0, 0, mido.Message("control_change", channel=ch, control=91, value=60))]
    def n(ch, t, l, p, v):
        ev.append((t, 1, mido.Message("note_on", channel=ch, note=p, velocity=v))); ev.append((t + l, 0, mido.Message("note_off", channel=ch, note=p)))
    def akor(t, l, nama):
        g = re.match(r"([A-G]b?)(.*)", nama); d = TANGGA[g[1][0]] - (1 if "b" in g[1] else 0); q = AKOR[g[2]]; r = d % 12 + 48
        n(1, t, l * .95, r - 12, 92)
        if l >= 2: n(1, t + l / 2, l / 2 * .9, r - 12 + (7 if l >= 3 else 0), 74)
        for i in q: n(2, t, l, r + 12 + i, 56)
        pola = [0, 1, 2, 1] if per != 3 else [0, 1, 2, 1, 2, 1]
        for i in range(int(l * 2)): n(0, t + i / 2, .9, r + 12 + q[pola[i % len(pola)] % len(q)] + (12 if petik in (106, 107) and i % 4 == 2 else 0), 84 if i % 2 == 0 else 64)
    bir = L["akor"].split("|"); t0 = awal - per + angkat * 0
    # pembuka: satu birama akor pertama + hitungan
    mulai = awal + angkat; akor(mulai - per - (per if mulai - per > per else 0), per, bir[0].split()[0])
    for i in range(int(per)): n(9, mulai - per - angkat + i, .2, 76, 96 if i == 0 else 74)
    for b, isi in enumerate(bir):
        a = isi.split()
        for i, x in enumerate(a): akor(mulai + b * per + i * per / len(a), per / len(a), x)
        for i in range(int(per * 2)):
            u = mulai + b * per + i / 2
            if i == 0: n(9, u, .2, 36, 62)
            elif i == per and per == 4 and L["bpm"] > 80: n(9, u, .2, 37, 44)
            n(9, u, .1, 70, 34 if i % 2 else 22)
    a = mulai + len(bir) * per; g = re.match(r"([A-G]b?)(.*)", bir[-1].split()[-1]); d = (TANGGA[g[1][0]] - (1 if "b" in g[1] else 0)) % 12
    for i, x in enumerate(AKOR[g[2]]): n(0, a + i * .12, 3, 60 + d + x, 80)
    n(1, a, 3, 36 + d, 80)
    for s, l, p, k, _ in N: n(3, awal + s, l * .92, p + (12 if guru in (77, 73) else 0), 52)
    tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(L["bpm"]))); lalu = 0
    for t, _, x in sorted(ev, key=lambda e: (e[0], e[1])):
        k = round(t * 480); x.time = k - lalu; lalu = k; tr.append(x)
    with tempfile.TemporaryDirectory() as T:
        m.save(T + "/a.mid"); subprocess.run(["fluidsynth", "-ni", "-g", ".7", "-r", "44100", "-F", T + "/a.wav", SF, T + "/a.mid"], check=True, capture_output=True)
        lama = (a + 2.5) * spb
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", T + "/a.wav", "-t", f"{lama:.3f}", "-af", f"afade=t=out:st={lama - 1.2:.3f}:d=1.2,loudnorm=I=-19:TP=-2", "-ar", "44100", "-ac", "2", "-b:a", "64k", jalur], check=True)
    return lama


def pos(u, d):
    r = urllib.request.Request(E + u, json.dumps(d).encode(), {"Content-Type": "application/json"}); return urllib.request.urlopen(r, timeout=300).read()


def vokal(N, awal, spb, lama, jalur, suara):
    """N -> mp3 vokal. Kembalian: waktu mulai huruf mati tiap not"""
    gaya, geser = suara; B = [round((awal + n[0]) * spb * FPS) for n in N]; A = [round((awal + n[0] + n[1]) * spb * FPS) for n in N]
    skor = [{"key": None, "frame_length": B[0], "lyric": ""}]; v = ""
    for i, n in enumerate(N):
        if n[3] != "_": v = VOK[n[3][-1]] if n[3] != "ワ" else "ア"
        skor.append({"key": n[2], "frame_length": A[i] - B[i], "lyric": n[3] if n[3] != "_" else v})
        j = (B[i + 1] if i + 1 < len(N) else round(lama * FPS)) - A[i]
        if j > 1: skor.append({"key": None, "frame_length": j, "lyric": ""})
        elif j: skor[-1]["frame_length"] += j
    skor = {"notes": skor}; q = json.loads(pos("/sing_frame_audio_query?speaker=6000", skor))
    q["f0"] = [f * 2 ** (geser / 12) for f in q["f0"]]; q["outputSamplingRate"] = SR; q["outputStereo"] = False
    w = pos(f"/frame_synthesis?speaker={gaya}", q)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "-", "-af", "highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=8:release=120,loudnorm=I=-16:TP=-1.5", "-ar", str(SR), "-ac", "1", "-b:a", "48k", jalur], input=w, check=True)
    # huruf mati dinyanyikan sebelum ketukan: dicari dari fonem terakhir sebelum batas not
    t, M = 0, {}
    for p in q["phonemes"]:
        if p["phoneme"] not in ("pau",): M[t] = p["phoneme"]
        t += p["frame_length"]
    k = sorted(M); out = []
    for b in B:
        dekat = min(k, key=lambda x: abs(x - b)); i = k.index(dekat)
        mati = i and M[k[i - 1]] not in "aiueoNAIUEO" and dekat - k[i - 1] < 30
        out.append((dekat - k[i - 1]) / FPS if mati and M[dekat] in "aiueoNAIUEO" else 0)
    return out


def buat(id):
    L = LAGU[id]; N, per, angkat = baca(id, L); spb = 60 / L["bpm"]; awal = 2 * per if per * spb < 2.2 else per   # ruang untuk pembuka & hitungan
    awal = max(awal, np.ceil(2.4 / spb / per) * per); awal += per - angkat if angkat else 0
    suku = [n for n in N if n[3] != "_"]; assert sum(b[0] for b in L["baris"]) == len(suku), (id, len(suku), [b[0] for b in L["baris"]])
    # kata bantu は / へ dibaca わ / え: ditulis katakana ワ supaya dinyanyikan benar
    i = 0
    for jml, jp, rj, arti in L["baris"]:
        grup = suku[i:i + jml]; i += jml
        if rj.endswith(" wa") and grup[-1][3] == "は": grup[-1][3] = "ワ"
        if rj == "yume wa ima mo megurite": grup[2][3] = "ワ"
    lama = iringan(id, L, N, per, angkat, awal, f"{OUT}/{id}-i.mp3")
    mati = {k: vokal(N, awal, spb, lama, f"{OUT}/{id}-{k}.mp3", v) for k, v in VOKAL.items()}
    r = lambda x: round(x, 3); W = []; j = 0; B = []
    for jml, *x in L["baris"]:
        B.append([j, *x]); j += jml
    for a, n in enumerate(N):
        if n[3] == "_": W[-1][1] = r((awal + n[0] + n[1]) * spb - W[-1][0]); continue
        W.append([r((awal + n[0]) * spb), r(n[1] * spb), n[2], n[3].replace("ワ", "は"), r(mati["w"][a])])
    return {"id": id, "jp": L["jp"], "nama": L["nama"], "ket": L["ket"], "bpm": L["bpm"], "ikon": L["ikon"], "warna": L["warna"], "lama": r(lama), "baris": B, "not": W}


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); pilih = sys.argv[1:] or list(LAGU); J = os.path.join(R, "js/lagu-karaoke.js")
    with ThreadPoolExecutor(2) as P: baru = {x["id"]: x for x in P.map(buat, pilih)}
    lama = {}
    if os.path.exists(J) and len(pilih) < len(LAGU): lama = {x["id"]: x for x in json.loads(re.search(r"LAGU = (\[.*\]);", open(J, encoding="utf-8").read(), re.S)[1])}
    isi = [{**lama, **baru}[k] for k in LAGU if k in {**lama, **baru}]
    open(J, "w", encoding="utf-8").write("/* Lagu karaoke Dunia. Dibuat tools/karaoke/buat.py, jangan disunting tangan.\n * baris = [suku kata pertama, tulisan, romaji, arti]; not = [mulai (dtk), lama, midi, suku kata, lama huruf mati sebelum ketukan]. */\nexport const LAGU = [\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in isi) + "\n];\n")
    for x in isi: print(x["id"], x["lama"], len(x["not"]))
