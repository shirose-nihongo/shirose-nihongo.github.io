#!/usr/bin/env python3
"""Tambah kalimat ke dialog choukai yang kependekan (berkas tambahan: n|m teks|f teks) lalu rekam ulang.
n = urutan di daftar berkas audio yang diberikan. Pengumuman satu suara: disisipkan sebelum kalimat penutup; percakapan: di akhir.
Pakai: VV_PORTS=50021,50022 python3 -I tools/jft_dialog_tambah.py daftar.json tambahan.txt ; lalu node tools/build-tryout-index.mjs"""
import json, multiprocessing as mp, os, re, sys

AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
sys.path.insert(0, os.path.join(AKAR, 'tools'))
import jft_dialog_panjang as P


def main():
    daftar = json.load(open(sys.argv[1]))
    teks = open(sys.argv[2], encoding='utf-8').read()
    os.chdir(AKAR)
    tambah, sisip = {}, {}
    for b in teks.split('\n'):
        if b:
            n, *g = b.split('|')
            n, _, mundur = n.partition('@')   # n@3 = sisipkan sebelum 3 giliran terakhir
            sisip[daftar[int(n)]] = int(mundur or 0)
            tambah.setdefault(daftar[int(n)], [({'m': '男', 'f': '女'}[x[0]], x[2:]) for x in g])
    T = json.load(open(P.TRY, encoding='utf-8'))
    asli = open(P.NAS, encoding='utf-8').read()
    N = json.loads(asli)
    naskah = {it['audio']: it for it in N['sections'][0]['items']}
    jobs = {}  # audio lama -> (audio baru, say baru, baris rekam); satu audio bisa dipakai >1 soal
    for q in (q for p in T['paket'] for q in p['soal'] if q['sec'] == 'listening' and q['audio'] in tambah):
        lama = q['audio']
        if lama not in jobs:
            baris = q['say'].split('\n')
            pos = [i for i, b in enumerate(baris) if b[:2] in ('男：', '女：')]
            giliran = [(baris[i][0], baris[i][2:]) for i in pos]
            baru = tambah[lama]
            if len({s for s, _ in giliran}) == 1:
                k = len(giliran) - 1
                baru = [(giliran[0][0], t) for _, t in baru]
            else:
                k = len(giliran) - sisip[lama]
            giliran[k:k] = baru
            path = re.sub(r'-([a-z])\.mp3$', lambda m: f'-{chr(ord(m[1]) + 1)}.mp3', lama)
            assert path != lama, lama
            it = naskah[lama]
            it['voices'] = {'M': 'sourin', 'F': 'goki', **it['voices']}
            it['script'] = [{'s': 'M' if s == '男' else 'F', 't': t} for s, t in giliran]
            it['audio'] = path
            say = '\n'.join(baris[:pos[0]] + [f'{s}：{t}' for s, t in giliran] + baris[pos[-1] + 1:])
            jobs[lama] = (path, say, [(it['voices'][l['s']], l['t']) for l in it['script']])
        q['audio'], q['say'] = jobs[lama][:2]
    assert len(jobs) == len(tambah), (len(jobs), len(tambah))
    print('rekam', len(jobs), flush=True)
    port = os.environ.get('VV_PORTS', '50021').split(',')
    antre = mp.Queue()
    for x in port:
        antre.put(x)
    with mp.Pool(len(port), P.mulai_pekerja, (antre,)) as pool:
        list(pool.imap_unordered(P.rekam, [(j[0], j[2]) for j in jobs.values()], chunksize=4))
    assert all(os.path.getsize(j[0]) for j in jobs.values())
    json.dump(T, open(P.TRY, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(N, open(P.NAS, 'w', encoding='utf-8'), ensure_ascii=False, **({'indent': 1} if '\n  ' in asli[:200] else {'separators': (',', ':')}))
    for x in jobs:
        os.remove(x)
    print('selesai')


if __name__ == '__main__':
    main()
