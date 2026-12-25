#!/usr/bin/env python3
"""Choukai JFT asli hanya memutar PERCAKAPAN; situasi & pertanyaan tampil di layar. Potong suara narator di awal
(situasi + pertanyaan) dan di akhir (pertanyaan diulang) dari audio VOICEVOX yang sudah ada.
File baru berakhiran -d.mp3 (cache lama otomatis terlewati). Idempoten.
Pakai: python3 -I tools/jft_audio_dialog.py [--dry] ; lalu node tools/build-tryout-index.mjs   (butuh ffmpeg)"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
TRY, NAS = 'data/jft/tryout.json', 'choukai/paket/n5-p905.json'
DRY = '--dry' in sys.argv
BATAS = 0.70   # jeda narator↔dialog = 0,65 dtk + jeda mesin suara; antar baris dialog hanya 0,4 dtk


def polos(s):
    return re.sub(r'\[[^\]]*\]|[\s、。？?！!「」]', '', s or '')


def jeda(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'silencedetect=noise=-45dB:d=0.3', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    j, m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', r).groups()[0:2], re.search(r'Duration: \d+:\d+:([\d.]+)', r)
    dur = int(j[0]) * 3600 + int(j[1]) * 60 + float(m.group(1))
    return dur, [(float(a), float(b)) for a, b in zip(re.findall(r'silence_start: ([\d.]+)', r), re.findall(r'silence_end: ([\d.]+)', r))]


def potong(x):
    """(alasan_gagal, path_baru). Tidak mengubah JSON."""
    lama = x['audio']
    baris = x['say'].split('\n')
    t_tanya = polos(x['q'])
    awal_narator = t_tanya in polos(baris[0]) or 'ています' in baris[0] and not baris[0].startswith(('男：', '女：'))
    akhir_narator = polos(baris[-1]) == t_tanya
    dialog = baris[1 if awal_narator else 0:len(baris) - 1 if akhir_narator else len(baris)]
    t_awal = polos(baris[0] if awal_narator else x['q'])
    t_akhir = polos(baris[-1] if akhir_narator else x['q'])
    dur, sil = jeda(lama)
    ekor = sil[-1][0] if sil and sil[-1][1] >= dur - 0.2 else dur
    dalam = [(a, b) for a, b in sil if b - a >= BATAS and a > 0.6 and b < dur - 0.2]
    if len(dalam) < 2:
        return f'jeda narator tidak ketemu ({len(dalam)})', None
    mulai, selesai = dalam[0][1], dalam[-1][0]
    laju_awal = (dalam[0][0] - 0.37) / len(t_awal)
    laju_akhir = (ekor - dalam[-1][1]) / len(t_akhir)
    laju_dialog = (selesai - mulai) / max(1, len(polos(''.join(b[2:] for b in dialog))))
    # pertanyaan pendek berkoma ("今、何人…") membuat rasio turun ke ±0,5 padahal potongannya benar
    if not 0.45 <= laju_awal / laju_akhir <= 1.60 or not 0.09 <= laju_dialog <= 0.40:
        return f'tidak cocok: awal/akhir={laju_awal / laju_akhir:.2f} dialog={laju_dialog:.2f}', None
    baru = lama[:-4] + '-d.mp3'
    if not DRY:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', lama, '-ss', f'{max(0, mulai - 0.30):.2f}', '-to', f'{selesai + 0.35:.2f}',
                        '-ac', '1', '-ar', '24000', '-b:a', '48k', baru], check=True)
    return None, baru


T = json.load(open(TRY, encoding='utf-8'))
N = json.load(open(NAS, encoding='utf-8'))
soal = [s for p in T['paket'] for s in p['soal'] if s['sec'] == 'listening' and s.get('audio') and not s['audio'].endswith('-d.mp3')]
with ThreadPoolExecutor(os.cpu_count() or 4) as ex:
    hasil = list(ex.map(potong, soal))
ganti, gagal = {}, []
for s, (alasan, baru) in zip(soal, hasil):
    if alasan:
        gagal.append((s['audio'], alasan))
    else:
        ganti[s['audio']] = baru
        s['audio'] = baru
print(f'audio: {len(soal)} | dipotong: {len(ganti)} | dilewati: {len(gagal)}')
for f, a in gagal[:40]:
    print('  lewati', os.path.basename(f), a)
if DRY:
    sys.exit()
for it in N['sections'][0]['items']:   # naskah voice-pack ikut tanpa narator, supaya CI tidak membuat ulang versi lama
    if it['audio'] in ganti:
        it['audio'] = ganti[it['audio']]
        it['script'] = [l for l in it['script'] if l['s'] != 'N']
with open(TRY, 'w', encoding='utf-8') as f:
    json.dump(T, f, ensure_ascii=False, separators=(',', ':'))
asli = open(NAS, encoding='utf-8').read()
with open(NAS, 'w', encoding='utf-8') as f:
    if '\n  ' in asli[:200]:
        json.dump(N, f, ensure_ascii=False, indent=1)
    else:
        json.dump(N, f, ensure_ascii=False, separators=(',', ':'))
for lama in ganti:
    os.remove(lama)
