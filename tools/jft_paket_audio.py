#!/usr/bin/env python3
"""Audio VOICEVOX untuk Choukai Full Test 21 dst. + sulit01. Butuh engine di http://127.0.0.1:50021 + ffmpeg.
Naskah masuk choukai/paket/n5-p905.json (paket naskah JFT, dipakai voice-pack.yml), field audio masuk tryout.json.
Nama file memuat sidik naskah: naskah berubah = file baru. Jalankan sesudah jft_paket_baru.py. --naskah = tanpa sintesis."""
import json, os, sys, glob, hashlib
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(R, 'tools')); os.chdir(R)
TRY, NAS = 'data/jft/tryout.json', 'choukai/paket/n5-p905.json'
baru = {os.path.basename(f)[:-4] for f in glob.glob('tools/jft-src/baru/ft*.txt')} | {'sulit01'} | {os.path.basename(f)[:-4] for f in glob.glob('tools/jft-src/standar/ft*.txt')}
T = json.load(open(TRY, encoding='utf-8')); D = json.load(open(NAS, encoding='utf-8'))
items = [i for i in D['sections'][0]['items'] if not i['id'].startswith('jft-baru-')]
mine = []
BACA = [('何ですか', 'なんですか'), ('の角を', 'のかどを'), ('市場で', 'いちばで'), ('も開いているので', 'もあいているので'),
        ('の後と', 'のあとと'), ('お米', 'おこめ'), ('米は', 'こめは'), ('米を', 'こめを'), ('一日雨', '一日あめ'), ('何時まで開いて', '何時まであいて')]
for p in T['paket']:
    if p['id'] not in baru: continue
    k = 0
    for x in p['soal']:
        if x['sec'] != 'listening': continue
        k += 1; h = hashlib.sha1(x['say'].encode()).hexdigest()[:6]
        mid = x['say'].split('\n')[1:-1]
        lines = [{'s': 'M' if l.startswith('男：') else 'F', 't': l[2:] if l[:2] in ('男：', '女：') else l} for l in mid]
        n = int(h, 16)
        v = {'N': 'aoyama', 'F': ['mochiko', 'goki', 'sora'][n % 3], 'M': ['kurono', 'sourin'][(n >> 3) % 2]}
        pengantar = x['say'].split('\n')[0]
        script = [{'s': 'N', 't': pengantar}, *lines, {'s': 'N', 't': x['q']}]
        iid = f"jft-baru-{p['id']}-{k:02d}-{h}"
        # teks khusus mesin suara (salah baca); nama file ditandai supaya hanya yang kena dibuat ulang
        import vv_build
        for s_ in script: s_['t'] = vv_build.rapat(s_['t'])
        asli = json.dumps(script, ensure_ascii=False)
        for s_ in script:
            for a, b in BACA: s_['t'] = s_['t'].replace(a, b)
        baca = json.dumps(script, ensure_ascii=False)
        if baca != asli: iid += '-' + hashlib.sha1(baca.encode()).hexdigest()[:4]
        iid += '-c2'   # c2: tempo 80% + intonasi (nama baru supaya cache HP ikut ganti)
        audio = f'audio/choukai/jft/baru/{iid}.mp3'
        it = {'id': iid, 'no': k, 'audio': audio, 'q': x['q'], 'script': script, 'voices': {r: v[r] for r in dict.fromkeys(s['s'] for s in script)}}
        mine.append(it); x['audio'] = audio; x['cid'] = iid
D['sections'][0]['items'] = items + mine
SUARA = '--suara-saja' in sys.argv   # hanya buat mp3, JSON tidak disentuh
if not SUARA: json.dump(D, open(NAS, 'w', encoding='utf-8'), ensure_ascii=False)
if '--naskah' not in sys.argv:
    import vv_build
    vv_build._choukai_file('n5', {'sections': [{**D['sections'][0], 'items': mine}]})
    hilang = [i['id'] for i in mine if not os.path.exists(i['audio'])]
    assert not hilang, hilang[:5]
    # buang mp3 baru yang tidak dipakai lagi
    pakai = {i['audio'] for i in mine}
    for f in glob.glob('audio/choukai/jft/baru/*.mp3'):
        if f not in pakai and not SUARA: os.remove(f)
if not SUARA: json.dump(T, open(TRY, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('naskah', len(mine))
