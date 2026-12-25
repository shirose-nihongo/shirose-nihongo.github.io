#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Shirose Nihongo — pembuat voice pack VOICEVOX.

Butuh: VOICEVOX (app atau engine) berjalan di http://127.0.0.1:50021, Python 3, dan ffmpeg.
Pemakaian (jalankan dari folder root repo):
    python tools/vv_build.py test                       # 10 contoh suara -> audio/vv/test/
    python tools/vv_build.py choukai n5 n4 n3 n2 n1     # audio Choukai (semua paket)
    python tools/vv_build.py choukai n5 --paket 2 3     # paket tertentu saja
    python tools/vv_build.py jlpt-jalur n5              # pasang jalur MP3 soal Full Test (tanpa engine)
    python tools/vv_build.py jlpt n5                    # buat MP3 Full Test yang belum ada
    python tools/vv_build.py materi n5                  # kosakata, kanji, bunpou N5
    python tools/vv_build.py materi n5 --only kosakata kanji kanji-contoh bunpou-contoh kosakata-contoh

File yang sudah ada dilewati, jadi aman dijalankan ulang kalau terhenti.
"""
import re
import json, os, sys, io, wave, struct, subprocess, urllib.request, urllib.parse, hashlib, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = os.environ.get("VOICEVOX_URL", "http://127.0.0.1:50021")
CFG = json.load(open(os.path.join(ROOT, "audio", "vv", "voices.json"), encoding="utf-8"))
VOICES = CFG["voices"]
RATE = 24000
LEVEL_SPEED = {"n5": .94, "n4": 1.0, "n3": 1.07, "n2": 1.12, "n1": 1.18}

def _req(path, data=None, ctype=None):
    for attempt in range(30):
        try:
            req = urllib.request.Request(ENGINE + path, data=data, method="POST")
            if ctype: req.add_header("Content-Type", ctype)
            return urllib.request.urlopen(req, timeout=120).read()
        except Exception as e:
            if attempt == 29 or (isinstance(e, urllib.error.HTTPError) and attempt >= 4): raise   # error dari engine (mis. teks aneh) tidak perlu diulang 30x
            print("  engine belum siap, coba lagi…", type(e).__name__, flush=True); time.sleep(5)

_speakers = None
def style_id(vkey):
    """Cari ID gaya dari nama karakter (aman bila ID berubah antar versi engine)."""
    global _speakers
    if _speakers is None:
        _speakers = json.loads(urllib.request.urlopen(ENGINE + "/speakers", timeout=30).read())
    v = VOICES[vkey]
    for sp in _speakers:
        if sp["name"] == v["name"]:
            for st in sp["styles"]:
                if st["name"] == v["style"]: return st["id"]
            return sp["styles"][0]["id"]
    raise SystemExit(f"Karakter {v['name']} tidak ditemukan di VOICEVOX. Pastikan sudah terpasang.")

# STANDAR SUARA seluruh situs: hanya 6 suara dewasa ini (aoyama, mochiko, goki, sora, kurono, sourin).
# no7 / nana (suara anak) dan kurita (remaja) sudah DIPENSIUNKAN dan tidak boleh dipakai lagi.
# JFT: semua suara tempo cepat yang SAMA (~8,5 mora/detik) dan jeda dipendekkan.
JFT_SPEED = {"aoyama": 1.02, "mochiko": 1.17, "goki": 1.31, "sora": 1.38, "kurono": 0.97, "sourin": 1.01}   # tanpa suara anak/remaja

JFT_TEMPO = 0.92   # permintaan pemilik: dengar contoh A (dulu 0.8)
# intonasi diperbesar supaya tidak datar; narator lebih tenang daripada tokoh
JFT_INTONASI = {"aoyama": 1.15, "mochiko": 1.3, "goki": 1.35, "sora": 1.35, "kurono": 1.35, "sourin": 1.3}
# 方 yang berarti "orang" harus dibaca かた (mesin membacanya ほう)
POLA_KATA = re.compile(r"(?<![夕両地味仕りい出使し方い])方(?=は|で|も|に|、|と|だけ|です)")
def ucap(t):
    """Khusus mesin suara JFT: kalimat tanya dibuat naik nadanya (kecuali tanggapan seperti そうですか)."""
    t = POLA_KATA.sub("かた", t)
    for salah, benar in (("表の階段", "おもての階段"), ("市場", "いちば"), ("なおし方", "なおしかた"), ("あらい方", "あらいかた"),
                         ("たくさんの方", "たくさんのかた"), ("いちばん上の", "いちばんうえの")):
        t = t.replace(salah, benar)
    t = re.sub(r"か。", "か？", t)
    return re.sub(r"((?:そう(?:です|なん(?:です)?)?|わかりました|そう)か)？", r"\1。", t)

# ---- ekspresi JFT: tiap kalimat diberi emosi dari isinya (VOICEVOX tidak berakting sendiri) ----
GAYA_SENANG = {"aoyama": 83, "mochiko": 79, "kurono": 39}   # id style 喜び; suara lain memakai nada & intonasi saja
EMOSI = [  # (nama, pola)  dicek berurutan
    ("kaget", r"^(えっ|ええっ|えー|え、|あれ[、。？]|あれっ|まあ[、。]|あっ|本当|ほんとう|うそ)|そうなんですか|知らなかった|びっくり|大変！"),
    ("sesal", r"申し訳|ごめん|残念|困った|困りました|すみません、(?!.*(か[。？]|ください|が、))|しまったんです|なくして|^あ、すみません。"),
    ("ajak", r"(ましょう|ましょうか|ませんか|ませんか|ない？|ようか|行こう|やろう|しよう|食べよう|見よう|帰ろう|飲もう|しようよ|ましょうよ)[。！？]?$|^(さあ|ほら|ねえ)[、！]"),
    ("minta", r"(てください|ないでください|お願いします|お願いできますか|てくれませんか|ていただけませんか)[。？]?$"),
    ("senang", r"よかった|助か|うれし|ありがとう|いいですね|いいね|楽しみ|おめでと|もちろん|喜んで|いいですよ|いいわよ|大丈夫ですよ|だいじょうぶですよ|^あ、あった|安心|それはいい"),
]
#            tempo  nada   intonasi(kali)
ATUR = {"kaget": (1.05, 0.07, 1.45), "senang": (1.03, 0.05, 1.35), "sesal": (0.93, -0.04, 0.85), "tanya": (1.0, 0.03, 1.45), "ajak": (1.04, 0.05, 1.45), "minta": (0.98, 0.025, 1.3), "biasa": (1.0, 0.0, 1.15)}

def emosi(k):
    for nama, pola in EMOSI:
        if re.search(pola, k): return nama
    return "tanya" if re.search(r"(か[。？]|？)$", k) else "biasa"

def kalimat_jft(text):
    return [k for k in re.split(r"(?<=[。？！?!])", text) if k.strip()]

def synth_jft(text, vkey, lvl_speed=None):
    """Satu giliran bicara: disintesis per kalimat, tiap kalimat dengan emosinya.
    lvl_speed=None -> tempo JFT; angka -> tempo level JLPT (intonasi/ekspresi tetap sama: pertanyaan naik, tidak datar)."""
    out = b""
    for i, k in enumerate(kalimat_jft(text)):
        e = "biasa" if vkey == "aoyama" else emosi(k)
        if vkey == "aoyama" and re.search(r"か[。？]$", k): e = "tanya"
        if e in ("kaget", "senang", "ajak"): k = re.sub(r"。$", "！", k) if not re.search(r"(か。|です。|ます。)$", k) else k
        if i: out += silence(0.22)
        out += synth(k, vkey, 1.0, True, e, lvl_speed)
    return out

def synth(text, vkey, speed=1.0, jft=False, rasa="biasa", lvl_speed=None):
    """Kembalikan sampel int16 mono 24 kHz (bytes)."""
    v = VOICES[vkey]; sid = GAYA_SENANG[vkey] if jft and rasa == "senang" and vkey in GAYA_SENANG else style_id(vkey)
    if jft: text = ucap(text)
    if jft and lvl_speed is None: text = text.replace('？', '。').replace('?', '。')   # JFT: tanpa nada tanya naik
    q = json.loads(_req(f"/audio_query?speaker={sid}&text=" + urllib.parse.quote(text)))
    q["speedScale"] = round(v.get("speed", 1.0) * speed, 3)
    q["pitchScale"] = v.get("pitch", 0.0)
    q["intonationScale"] = v.get("intonation", 1.0)
    if jft:
        tempo, nada, kali = ATUR[rasa]
        if rasa == "senang" and vkey in GAYA_SENANG: nada, kali = 0.0, 1.0   # style 喜び sudah ekspresif
        if lvl_speed is None:
            q["speedScale"] = round(JFT_SPEED[vkey] * JFT_TEMPO * tempo, 3); q["pauseLengthScale"] = 0.8
        else:   # JLPT: tempo mengikuti level, jeda normal
            q["speedScale"] = round(v.get("speed", 1.0) * lvl_speed * tempo, 3)
        q["pitchScale"] = nada; q["intonationScale"] = round(JFT_INTONASI[vkey] * kali, 3)
    q["volumeScale"] = v.get("volume", 1.0)
    q["prePhonemeLength"] = 0.05; q["postPhonemeLength"] = 0.08
    q["outputSamplingRate"] = RATE; q["outputStereo"] = False
    wav = _req(f"/synthesis?speaker={sid}", json.dumps(q).encode(), "application/json")
    with wave.open(io.BytesIO(wav)) as w:
        return w.readframes(w.getnframes())

def silence(sec): return b"\x00\x00" * int(RATE * sec)

def to_mp3(pcm, out, br="48k"):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    p = subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                        "-c:a", "libmp3lame", "-b:a", br, out], input=pcm)
    if p.returncode: raise SystemExit("ffmpeg gagal. Pastikan ffmpeg terpasang (winget install ffmpeg).")

def log(*a): print(time.strftime("%H:%M:%S"), *a, flush=True)

# ---------------- TEST 10 VOICES ----------------
SAMPLE = "こんにちは。シロセ日本語へようこそ。一緒に日本語を勉強しましょう。"
def cmd_test(_):
    for k, v in VOICES.items():
        out = os.path.join(ROOT, "audio", "vv", "test", f"{k}.mp3")
        to_mp3(silence(.1) + synth(SAMPLE, k) + silence(.2), out)
        log("OK", k, v["name"], "→", os.path.relpath(out, ROOT))

# ---------------- CHOUKAI ----------------
def cmd_choukai(levels):
    """Paket 1 (choukai/jlpt-{lvl}.json) + semua paket di choukai/paket/{lvl}-p*.json.
    Tambah --paket 2 3 untuk membuat paket tertentu saja (1 = paket asli)."""
    import glob
    only = None
    if "--paket" in levels:
        i = levels.index("--paket"); only = {int(x) for x in levels[i + 1:]}; levels = levels[:i]
    for lvl in levels:
        files = [(1, os.path.join(ROOT, "choukai", f"jlpt-{lvl}.json"))]
        for f in sorted(glob.glob(os.path.join(ROOT, "choukai", "paket", f"{lvl}-p*.json")),
                        key=lambda x: int(x.rsplit("-p", 1)[1].split(".")[0])):
            files.append((int(f.rsplit("-p", 1)[1].split(".")[0]), f))
        for pk, f in files:
            if only and pk not in only: continue
            print(f"== {lvl.upper()} paket {pk}", flush=True)
            _choukai_file(lvl, json.load(open(f, encoding="utf-8")))

# Spasi di teks Jepang (untuk tampilan) dibaca mesin suara sebagai jeda: buang sebelum sintesis.
_J = "[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef0-9]"
def rapat(t):
    return re.sub(f"(?<={_J})[ \u3000]+(?={_J})", "", t)

def _choukai_file(lvl, d):
        sp = LEVEL_SPEED[lvl]
        for sec in d["sections"]:
            out = os.path.join(ROOT, sec["instrAudio"])
            if not os.path.exists(out):
                to_mp3(silence(.2) + synth(rapat(sec["instr"]) if "/jft/" in sec["instrAudio"] else sec["instr"], sec.get("instrVoice", "aoyama"), sp, "/jft/" in sec["instrAudio"]) + silence(.4), out)
            for it in sec["items"]:
                _soal(it, sp)

def _soal(it, sp):
    """Satu soal Choukai -> MP3 di it["audio"]. File yang sudah ada dilewati."""
    out = os.path.join(ROOT, it["audio"])
    if os.path.exists(out): return
    try:
        jft = it["audio"].startswith("audio/choukai/jft/")   # JFT: tempo cepat, jeda pendek
        pcm = silence(.3)
        for i, l in enumerate(it["script"]):
            # semua soal (JFT & JLPT): intonasi ekspresif, kalimat tanya naik. Beda hanya di tempo.
            pcm += synth_jft(rapat(l["t"]), it["voices"][l["s"]], None if jft else sp)
            nxt = it["script"][i + 1]["s"] if i + 1 < len(it["script"]) else None
            pcm += silence((0.65 if jft else 1.0) if l["s"] == "N" or nxt == "N" else (0.4 if jft else 0.45))
    except Exception as e:   # satu soal gagal jangan membuang audio soal lain
        log("GAGAL", it["id"], type(e).__name__, e); return
    to_mp3(pcm, out)
    log("choukai", it["id"])

# ---------------- CHOUKAI di Full Test JLPT (jlpt/index.json) ----------------
JLPT_AUDIO = "audio/choukai/jlpt/"

def _jlpt_files(lvl):
    idx = json.load(open(os.path.join(ROOT, "jlpt", "index.json"), encoding="utf-8"))
    for m in idx["level"][lvl]["full"]:
        path = os.path.join(ROOT, "jlpt", m["file"])
        yield path, json.load(open(path, encoding="utf-8"))

def _jlpt_soal(d):
    return [q for s in d["sections"] for q in s["items"] if q.get("ck", {}).get("script")]

def jlpt_kurang(lvl):
    """Soal yang jalur rekamannya sudah dipasang tetapi MP3-nya belum ada, satu per file."""
    kurang = {}
    for _, d in _jlpt_files(lvl):
        for q in _jlpt_soal(d):
            a = q["ck"].get("audio") or ""
            if a.startswith(JLPT_AUDIO) and not os.path.exists(os.path.join(ROOT, a)):
                kurang[a] = {**q["ck"], "id": q["id"]}
    return list(kurang.values())

def cmd_jlpt(levels):
    for lvl in levels:
        soal = jlpt_kurang(lvl)
        log(lvl, "rekaman JLPT yang kurang:", len(soal))
        for it in soal: _soal(it, LEVEL_SPEED[lvl])

def cmd_jlpt_jalur(levels):
    """Pasang jalur MP3 pada soal tanpa rekaman. Nama file = hash naskah+suara, jadi naskah sama berbagi
    satu file dan naskah yang diubah otomatis mendapat nama baru. Sebelum MP3 ada, pemutar memakai TTS."""
    for lvl in levels:
        n = 0
        for path, d in _jlpt_files(lvl):
            ubah = 0
            for q in _jlpt_soal(d):
                ck = q["ck"]
                if ck.get("audio") and not ck["audio"].startswith(JLPT_AUDIO): continue
                # tempo & ekspresi ikut di-hash: kalau diubah, rekaman lama tidak dipakai lagi
                isi = json.dumps([ck["script"], ck["voices"], LEVEL_SPEED[lvl], ATUR], ensure_ascii=False, sort_keys=True)
                baru = f"{JLPT_AUDIO}{lvl}/{hashlib.sha1(isi.encode()).hexdigest()[:16]}.mp3"
                if ck.get("audio") != baru: ck["audio"] = baru; ubah += 1
            if ubah:
                with open(path, "w", encoding="utf-8") as f: json.dump(d, f, ensure_ascii=False, separators=(",", ":"))
                n += ubah
        log(lvl, "jalur dipasang:", n)

# ---------------- MATERI (sprite per 50 klip) ----------------
import re
_RUBY = re.compile(r"[\u3005\u4e00-\u9fff\u30f6]+\[([^\]]+)\]")
def clean_say(t):
    """'私[わたし]は 学生[がくせい]だ。' -> 'わたしは学生だ。' (bacaan dalam kurung dipakai, tidak dibaca dua kali)."""
    t = _RUBY.sub(lambda m: m.group(1), t or "")
    t = re.sub(r"\[[^\]]*\]", "", t)
    return re.sub(r"\s+", "", t)

def ssw_slugs():
    """Bidang SSW selain building-cleaning (ssw-bc) yang punya data/ssw/{slug}/vocab.json, urut tetap."""
    import glob
    return sorted(os.path.basename(os.path.dirname(f)) for f in glob.glob(os.path.join(ROOT, "data", "ssw", "*", "vocab.json"))
                  if os.path.basename(os.path.dirname(f)) != "building-cleaning")

def ssw_levels():
    return ["ssw-" + s for s in ssw_slugs()]

def _ssw_vocab_jobs(lvl, R):
    """Voice pack kosakata per bidang SSW (level ssw-{slug}). Kata yang sudah ada di ssw-bc / bidang sebelumnya
    tidak dibuat ulang (situs mencari ke semua level). Kunci = kata (sama dengan yang dikirim js/ssw.js), bacaan = kana."""
    import glob
    slug = lvl[4:]; seen = set()
    for it in json.load(open(os.path.join(ROOT, "data", "kosakata-ssw-bc.json"), encoding="utf-8")):
        seen.add((it.get("kata") or it.get("k") or "").strip())
    jobs = {"kosakata": {}, "kosakata-contoh": {}}
    for s in ssw_slugs():
        items = json.load(open(os.path.join(ROOT, "data", "ssw", s, "vocab.json"), encoding="utf-8"))["items"]
        for it in items:
            kata = (it.get("kata") or it.get("kana") or "").strip()
            if not kata or kata in seen: continue
            seen.add(kata)
            if s == slug: jobs["kosakata"][kata] = clean_say(it.get("kana") or kata)
        if s == slug: break
    def plain(t): return re.sub(r"\{([^|{}]+)\|([^{}]+)\}", r"\2", t or "").replace("**", "")
    for f in sorted(glob.glob(os.path.join(ROOT, "data", "ssw", slug, "bab*.json"))):
        b = json.load(open(f, encoding="utf-8")).get("bab") or {}
        for t in [b.get("title")] + [sb.get("title") for sb in b.get("subs", [])]:
            jp = plain((t or {}).get("jp")).strip()
            if jp: jobs["kosakata-contoh"].setdefault(jp, clean_say(jp))
    return {cat: (R[cat], items) for cat, items in jobs.items() if items}

def materi_jobs(lvl):
    """(kategori, kunci teks yang dipakai situs, teks yang dibacakan, voice)."""
    R = CFG["roles"]; jobs = {}
    def add(cat, key, say):
        key = (key or "").strip(); say = clean_say(say or key)
        if key and key not in jobs.setdefault(cat, {}): jobs[cat][key] = say
    import re as _re
    def _plain_ruby(t): return _re.sub(r"\{([^|{}]+)\|([^{}]+)\}", r"\2", t or "").replace("**", "")
    if lvl.startswith("ssw-") and lvl != "ssw-bc":
        return _ssw_vocab_jobs(lvl, R)
    if lvl.startswith("kaiwa-"):
        # Kaiwa: kosakata (mochiko) + dialog 3 pasang suara dewasa (kaiwa-a/b, c/d, e/f), dipilih dari angka pada id adegan.
        f = "kaiwa.json" if lvl == "kaiwa-umum" else "kaiwa-ssw.json"
        for sc in json.load(open(os.path.join(ROOT, "data", "kaiwa", f), encoding="utf-8"))["scenes"]:
            pair = int(re.sub(r"\D", "", sc["id"]) or 0) % 3
            for kt, _ in sc["vocab"]: add("kosakata", kt, None)
            for w, jp, _ in sc["dialog"]: add("kaiwa-" + "abcdef"[pair * 2 + (0 if w == "A" else 1)], jp, None)
        return {cat: (R[cat], items) for cat, items in jobs.items()}
    if lvl == "kana":
        kd = json.load(open(os.path.join(ROOT, "data", "kana.json"), encoding="utf-8"))
        for ck, c in kd["chars"].items():
            add("kosakata", ck.split(":", 1)[1], None)
            if c.get("w"): add("kosakata", c["w"], None)
        kb = json.load(open(os.path.join(ROOT, "data", "kana-baca.json"), encoding="utf-8"))
        for grp in ("hira", "kata"):
            for w in kb[grp]: add("kosakata", w["k"], None)
        src = open(os.path.join(ROOT, "js", "kana-center.js"), encoding="utf-8").read()
        for m in _re.findall(r'eg\("([^"]+)"', src): add("kosakata", m, None)
        return {cat: (R[cat], items) for cat, items in jobs.items()}
    def _load(name):
        # level pseudo (mis. "ssw-bc") hanya punya kosakata; file kanji/bunpou boleh tidak ada.
        pth = os.path.join(ROOT, "data", f"{name}-{lvl}.json")
        if not os.path.exists(pth) and lvl.startswith("ssw-"): return []
        return json.load(open(pth, encoding="utf-8"))
    for it in _load("kosakata"):
        kata = it.get("kata") or it.get("k") or ""; kana = it.get("kana") or it.get("f") or ""
        add("kosakata", kata, kana or kata)
        add("kosakata-contoh", it.get("contoh") or it.get("ej") or "", None)
    for it in _load("kanji"):
        add("kanji", it.get("kanji") or it.get("k"), None)
        for c in it.get("c") or []: add("kanji-contoh", c.get("k"), c.get("r") or c.get("k"))
    for it in _load("bunpou"):
        add("bunpou-contoh", it.get("contoh") or "", None)
    if lvl.startswith("ssw-"):
        # judul bab/subbab yang bisa diputar (kunci = teks JP dengan furigana → bacaan, sama dengan yang dikirim situs)
        import glob
        for f in sorted(glob.glob(os.path.join(ROOT, "data", "ssw", "building-cleaning", "bab*.json"))):
            b = json.load(open(f, encoding="utf-8"))["bab"]
            add("kosakata-contoh", _plain_ruby(b["title"]["jp"]), None)
            for sb in b["subs"]: add("kosakata-contoh", _plain_ruby(sb["title"]["jp"]), None)
    return {cat: (R[cat], items) for cat, items in jobs.items()}

def cmd_materi(args):
    only = []
    if "--only" in args:
        i = args.index("--only"); only = args[i + 1:]; args = args[:i]
    PER, GAP = 50, 0.5
    for lvl in args:
        jobs = materi_jobs(lvl)
        order = [c for c in (only or ["kosakata", "kanji", "kanji-contoh", "bunpou-contoh", "kosakata-contoh"] + ["kaiwa-" + x for x in "abcdef"]) if c in jobs]
        for cat in order:
            vkey, items = jobs[cat]
            base = os.path.join(ROOT, "audio", "vv", lvl, cat)
            idx_path = base + ".json"
            index = json.load(open(idx_path, encoding="utf-8")) if os.path.exists(idx_path) else {"voice": vkey, "clips": {}}
            keys = list(items.keys())
            for s in range(0, len(keys), PER):
                n = s // PER; out = os.path.join(base, f"{n:03d}.mp3")
                chunk = keys[s:s + PER]
                if os.path.exists(out) and all(k in index["clips"] for k in chunk): continue
                pcm = silence(GAP); pos = GAP
                for k in chunk:
                    sp = CFG.get("materiSpeed", {}).get(cat, 1.0)
                    # dialog Kaiwa: ekspresif per kalimat (tanya naik, tidak datar); lainnya: bacaan datar jelas
                    a = synth_jft(items[k], vkey, sp) if cat.startswith("kaiwa-") else synth(items[k], vkey, sp)
                    dur = len(a) / 2 / RATE
                    index["clips"][k] = [n, round(pos, 3), round(dur, 3)]
                    pcm += a + silence(GAP); pos += dur + GAP
                to_mp3(pcm, out, "32k" if lvl.startswith("ssw-") and lvl != "ssw-bc" else "48k")
                json.dump(index, open(idx_path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
                log(lvl, cat, f"{min(s + PER, len(keys))}/{len(keys)}")

if __name__ == "__main__":
    if len(sys.argv) < 2: print(__doc__); sys.exit(0)
    if sys.argv[1] == "jlpt-jalur": cmd_jlpt_jalur(sys.argv[2:]); sys.exit(0)
    try: urllib.request.urlopen(ENGINE + "/version", timeout=5)
    except Exception: raise SystemExit(f"VOICEVOX belum jalan di {ENGINE}. Buka aplikasi VOICEVOX dulu.")
    {"test": cmd_test, "choukai": cmd_choukai, "jlpt": cmd_jlpt, "materi": cmd_materi}[sys.argv[1]](sys.argv[2:])
