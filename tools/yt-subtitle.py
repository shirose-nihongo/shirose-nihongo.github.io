"""Link YouTube -> unduh audio -> Whisper -> segmen subtitle [{t, e, jp}] (JSON).
Pakai:  python3 tools/yt-subtitle.py <link-atau-id> [--model small] [--lang ja] [--out hasil.json]
Butuh:  pip install yt-dlp faster-whisper  (dan ffmpeg). Terjemahan Indonesia ditambahkan terpisah (field "id" per segmen).
Hasilnya dimasukkan ke data/youtube.json -> {"id": <kode video>, "judul": ..., "level": ..., "sub": [...]}. """
import argparse, json, os, re, subprocess, sys, tempfile

ap = argparse.ArgumentParser()
ap.add_argument("url"); ap.add_argument("--model", default="small"); ap.add_argument("--lang", default="ja"); ap.add_argument("--out", default=""); ap.add_argument("--audio", default="", help="pakai file wav yang sudah ada (lewati unduhan)")
a = ap.parse_args()
m = re.search(r"(?:v=|youtu\.be/|shorts/|embed/)([\w-]{11})", a.url) or re.fullmatch(r"([\w-]{11})", a.url)
if not m:
    sys.exit("Link YouTube tidak dikenali")
vid = m.group(1)
tmp = tempfile.mkdtemp(prefix="yt-")
wav = a.audio or os.path.join(tmp, vid + ".wav")
if not a.audio:
    for percobaan in range(6):   # YouTube kadang membalas 403 acak; coba lagi dengan klien pemutar berbeda
        klien = ["default", "tv", "android", "web_safari", "mweb", "ios"][percobaan]
        r = subprocess.run([sys.executable, "-m", "yt_dlp", "-x", "--audio-format", "wav", "--extractor-args", f"youtube:player_client={klien}", "-o", os.path.join(tmp, "%(id)s.%(ext)s"), f"https://www.youtube.com/watch?v={vid}"])
        if r.returncode == 0:
            break
    else:
        sys.exit("Gagal mengunduh audio setelah beberapa percobaan")
from faster_whisper import WhisperModel
model = WhisperModel(a.model, device="cpu", compute_type="int8")
segs, info = model.transcribe(wav, language=a.lang, vad_filter=True, beam_size=5)
sub = [{"t": round(s.start, 2), "e": round(s.end, 2), "jp": s.text.strip()} for s in segs if s.text.strip()]
hasil = {"id": vid, "durasi": round(info.duration, 1), "sub": sub}
teks = json.dumps(hasil, ensure_ascii=False, indent=1)
if a.out:
    open(a.out, "w", encoding="utf-8").write(teks)
print(teks)
