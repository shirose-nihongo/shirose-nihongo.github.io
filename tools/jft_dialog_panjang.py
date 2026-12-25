#!/usr/bin/env python3
"""Panjangkan percakapan choukai JFT: tambah pembuka dan penutup sesuai situasi. Isi inti (dan jawaban) tidak disentuh,
pengumuman satu pembicara dibiarkan. Audio baru berakhiran -p.mp3 (VOICEVOX). Idempoten, bisa dilanjutkan kalau putus.
Pakai: VV_PORTS=50021,50022 python3 -I tools/jft_dialog_panjang.py [--cek] ; lalu node tools/build-tryout-index.mjs"""
import json, multiprocessing as mp, os, re, sys, zlib

AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
sys.path.insert(0, os.path.join(AKAR, 'tools'))
import vv_build

os.chdir(AKAR)
TRY, NAS = 'data/jft/tryout.json', 'choukai/paket/n5-p905.json'
BARIS = re.compile(r'^([男女])：(.*)$')

# tiap gaya: (daftar pembuka, daftar penutup); A = pembicara pertama, B = lawan bicaranya
GAYA = {
    'santai': (
        [['A:ねえ、今、ちょっと いい？', 'B:うん、いいよ。どうしたの？'], ['A:あのさ、ちょっと 話が あるんだけど。', 'B:うん、何？'],
         ['A:ねえねえ、今 時間 ある？', 'B:うん、あるよ。']],
        [['A:じゃあ、また あとでね。', 'B:うん、あとでね。'], ['A:じゃ、そういう ことで。', 'B:うん、オッケー。']]),
    'telepon': (
        [['A:もしもし。いつも お世話に なって います。', 'B:こちらこそ、いつも お世話に なって います。'],
         ['A:もしもし。今、お時間 よろしいですか。', 'B:はい、だいじょうぶです。']],
        [['A:では、よろしく お願いします。', 'B:はい。失礼いたします。'], ['A:それでは、失礼します。', 'B:はい、失礼いたします。']]),
    'rekan': (
        [['A:お疲れさまです。', 'B:あ、お疲れさまです。', 'A:今、ちょっと いいですか。', 'B:はい、何ですか。'],
         ['A:すみません、今、お時間 ありますか。', 'B:はい、だいじょうぶですよ。']],
        [['A:じゃあ、また あとで。', 'B:はい、また あとで。'], ['A:では、よろしく お願いします。', 'B:こちらこそ、よろしく お願いします。']]),
    'sopan': (
        [['A:あの、すみません。ちょっと 聞いても いいですか。', 'B:はい、いいですよ。'],
         ['A:すみません、今、ちょっと よろしいですか。', 'B:はい、どうぞ。']],
        [['A:どうも ありがとうございました。', 'B:いいえ、どういたしまして。'], ['A:わかりました。ありがとうございます。', 'B:いいえ。']]),
}
SUDAH_PAMIT = ['B:いいえ、どういたしまして。', 'A:では、失礼します。']


def gaya(narasi, isi):
    if '電話' in narasi or any(t.startswith('もしもし') for t in isi):
        return 'telepon'
    if not re.search(r'です|ます|ました|ません|ください|ましょう', ''.join(isi)):
        return 'santai'
    if re.search(r'会社|同僚|仕事|工場|学校|先生', narasi):
        return 'rekan'
    return 'sopan'


def panjang(say):
    """(say_baru, [(男|女, teks)]) atau None untuk pengumuman / monolog."""
    baris = say.split('\n')
    pos = [i for i, b in enumerate(baris) if BARIS.match(b)]
    if not pos:
        return None
    dialog = [BARIS.match(baris[i]).groups() for i in pos]
    if len({s for s, _ in dialog}) < 2:
        return None
    assert pos == list(range(pos[0], pos[-1] + 1)), say
    a = dialog[0][0]
    siapa = {'A': a, 'B': '女' if a == '男' else '男'}
    buka, tutup = GAYA[gaya(' '.join(baris[:pos[0]]), [t for _, t in dialog])]
    n = zlib.crc32(say.encode())
    buka = buka[n % len(buka)]
    tutup = SUDAH_PAMIT if 'ありがとう' in dialog[-1][1] else tutup[n // 7 % len(tutup)]
    isi = list(dialog)
    if any('すみません' in x for x in buka):   # jangan "すみません" dua kali berturut-turut
        isi[0] = (a, re.sub(r'^(あの、)?すみません(が)?、\s*', '', isi[0][1]))
    jadi = [(siapa[x[0]], x[2:]) for x in buka] + isi + [(siapa[x[0]], x[2:]) for x in tutup]
    return '\n'.join(baris[:pos[0]] + [f'{s}：{t}' for s, t in jadi] + baris[pos[-1] + 1:]), jadi


_cache = {}


def mulai_pekerja(antre):
    vv_build.ENGINE = f'http://127.0.0.1:{antre.get()}'


def rekam(job):
    path, giliran = job
    if os.path.exists(path):
        return
    pcm = vv_build.silence(.3)
    for i, (vkey, t) in enumerate(giliran):
        if (vkey, t) not in _cache:
            _cache[vkey, t] = vv_build.synth_jft(vv_build.rapat(t), vkey, None)
        pcm += (vv_build.silence(.4) if i else b'') + _cache[vkey, t]
    vv_build.to_mp3(pcm + vv_build.silence(.4), path + '.tmp.mp3', '32k')
    os.replace(path + '.tmp.mp3', path)


def main():
    T = json.load(open(TRY, encoding='utf-8'))
    asli_nas = open(NAS, encoding='utf-8').read()
    N = json.loads(asli_nas)
    naskah = {it['audio']: it for it in N['sections'][0]['items']}
    jobs, lama, lewat = [], [], 0
    for s in (s for p in T['paket'] for s in p['soal'] if s['sec'] == 'listening'):
        if s['audio'].endswith('-p.mp3'):
            continue
        hasil = panjang(s['say'])
        if not hasil:
            lewat += 1
            continue
        it = naskah[s['audio']]
        baru = re.sub(r'(-d)?\.mp3$', '-p.mp3', s['audio'])
        s['say'], giliran = hasil
        it['script'] = [{'s': 'M' if x == '男' else 'F', 't': t} for x, t in giliran]
        jobs.append((baru, [(it['voices'][l['s']], l['t']) for l in it['script']]))
        lama.append(s['audio'])
        s['audio'] = it['audio'] = baru
    print(f'dipanjangkan: {len(jobs)}, dibiarkan (monolog): {lewat}')
    if '--cek' in sys.argv:
        for _, g in jobs[::150]:
            print(' / '.join(t for _, t in g))
        return
    port = os.environ.get('VV_PORTS', '50021').split(',')
    antre = mp.Queue()
    for x in port:
        antre.put(x)
    with mp.Pool(len(port), mulai_pekerja, (antre,)) as pool:
        for i, _ in enumerate(pool.imap(rekam, jobs, chunksize=8), 1):
            if i % 50 == 0:
                print(f'{i}/{len(jobs)}', flush=True)
    with open(TRY, 'w', encoding='utf-8') as f:
        json.dump(T, f, ensure_ascii=False, separators=(',', ':'))
    with open(NAS, 'w', encoding='utf-8') as f:
        json.dump(N, f, ensure_ascii=False, **({'indent': 1} if '\n  ' in asli_nas[:200] else {'separators': (',', ':')}))
    for x in lama:
        if os.path.exists(x):
            os.remove(x)


if __name__ == '__main__':
    main()
