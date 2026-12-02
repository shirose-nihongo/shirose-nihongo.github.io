#!/usr/bin/env python3
"""Hilangkan soal kembar antar paket di data/jft/tryout.json (hasil audit Des 2026):
 - 5 soal vocab dengan kalimat yang sama (ft20, ft09, ft27, ft26, ft33) → diganti soal baru yang belum dipakai
 - 2 soal dokkai dengan pertanyaan sama persis dalam satu paket (ft02, ft14) → pertanyaan diberi konteks
 - pertanyaan dokkai yang sama di paket berbeda diberi konteks judul pamflet
 - pamflet 'まちの そうじ' dipakai di ft17 dan ft20 → ft20 diganti pamflet baru (kolam renang)
Idempoten. Pakai: python3 -I tools/jft_dedup.py"""
import json, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(root, 'data/jft/tryout.json'); T = json.load(open(p, encoding='utf-8')); P = {x['id']: x for x in T['paket']}
norm = lambda s: re.sub(r'\[[^\]]*\]|\s+', '', str(s))
def mk(sec, q, opts, a, n, arti_kenapa):
    """opts = daftar teks; arti_kenapa = [(arti, kenapa)] urut sama dgn opts (kenapa benar otomatis)"""
    return {'sec': sec, 'q': q, 'o': opts, 'a': a, 'n': n, 'ref': 'Shirose (orisinal)', 'lv': 'A2',
            'penjelasan': {'benar': n, 'opsi': [{'teks': o, 'arti': ak[0], 'kenapa': ('Benar. ' + n) if i == a else ak[1]} for i, (o, ak) in enumerate(zip(opts, arti_kenapa))]}}
GANTI = {
 ('ft20', '【病院】'): mk('vocab', '「わたしの【趣味】は 音楽です。」【趣味】の 読み方は どれですか。', ['しゅみ', 'しゅうみ', 'しょみ', 'しゅび'], 0, '趣味 = しゅみ.',
     [('hobi', ''), ('bukan bacaan', 'Salah: Bacaan 趣味 tidak memakai ゆう panjang.'), ('bukan bacaan', 'Salah: Bunyinya しゅ, bukan しょ.'), ('bukan bacaan', 'Salah: Akhirnya み, bukan び.')]),
 ('ft09', 'はたらきます'): mk('vocab', '「毎朝 新聞を【よみます】。」【よみます】を 漢字で 書くと どれですか。', ['読みます', '続みます', '話みます', '売みます'], 0, 'よみます = 読みます.',
     [('membaca', ''), ('kanji mirip', 'Salah: 続 dibaca つづ(く), artinya melanjutkan.'), ('kanji mirip', 'Salah: 話 dibaca はな(す), artinya berbicara.'), ('kanji mirip', 'Salah: 売 dibaca う(る), artinya menjual.')]),
 ('ft27', 'はたらきます'): mk('vocab', '「ここに 一列に【ならびます】。」【ならびます】を 漢字で 書くと どれですか。', ['並びます', '立びます', '普びます', '並ぶます'], 0, 'ならびます = 並びます.',
     [('berbaris', ''), ('kanji mirip', 'Salah: 立 dibaca た(つ), artinya berdiri.'), ('kanji mirip', 'Salah: 普 bukan kanji untuk ならぶ.'), ('okurigana salah', 'Salah: Okurigananya 並び(ます), bukan 並ぶます.')]),
 ('ft26', 'ちがう 電車'): mk('vocab', 'この 道を まっすぐ（　）ください。', ['いって', 'いき', 'いく', 'いか'], 0, 'V て + ください.',
     [('pergi (bentuk て)', ''), ('bentuk ます', 'Salah: Sebelum ください harus bentuk て.'), ('bentuk kamus', 'Salah: Sebelum ください harus bentuk て.'), ('bentuk ない', 'Salah: Sebelum ください harus bentuk て.')]),
 ('ft33', 'へんな 音'): mk('vocab', 'ここに なまえを（　）ください。', ['かいて', 'かく', 'かき', 'かか'], 0, 'V て + ください.',
     [('tulis (bentuk て)', ''), ('bentuk kamus', 'Salah: Sebelum ください harus bentuk て.'), ('bentuk ます (stem)', 'Salah: Sebelum ください harus bentuk て.'), ('bentuk ない (stem)', 'Salah: Sebelum ください harus bentuk て.')]),
}
n = 0
for (pid, kunci), baru in GANTI.items():
    pk = P[pid]
    for i, q in enumerate(pk['soal']):
        if kunci in q['q'] and q['sec'] in ('vocab', 'conv') and not q.get('baru_dedup'):
            baru['baru_dedup'] = 1; pk['soal'][i] = baru; n += 1; break
# pertanyaan kembar dalam satu paket
for pid, idx, awal, akhir in (('ft02', 48, '朝の あいさつは どれですか。', 'きょうの あいさつの お知らせで、朝の あいさつは どれですか。'), ('ft14', 47, '日曜日は どうですか。', 'お店の しょうかいで、日曜日は どうですか。')):
    q = P[pid]['soal'][idx]
    if q['q'] == awal: q['q'] = akhir; n += 1
# pamflet kembar ft20
pool = {'t': 'price', 'e': '🏊', 'j': '区民プールの ごあんない', 's': '中央プール', 'r': [['料金', '大人 400円・中学生 以下 200円・65才 以上 200円'], ['時間', '9:00〜 21:00（月曜日は 休み）'], ['回数券', '10回分 3,500円（大人）'], ['水着', '持ち込み 自由／貸し出しは ありません'], ['帽子', 'かならず かぶって ください']], 'f': '小さい こどもは 大人と いっしょに', 'n3': 1}
pq = [mk('reading', '65才の 人と 大人 2人が 入ります。ぜんぶで いくらですか。', ['1,000円', '1,200円', '800円', '1,400円'], 0, '200+400×2.',
         [('1.000 yen', ''), ('1.200 yen', 'Salah: 65才 以上は 200円です（400円では ありません）。'), ('800 yen', 'Salah: 大人 2人は 400円ずつです。'), ('1.400 yen', 'Salah: 計算が ちがいます。')]),
      mk('reading', '大人が 10回分の 回数券を 買うと、1回 いくらに なりますか。', ['350円', '400円', '300円', '3,500円'], 0, '3,500÷10.',
         [('350 yen', ''), ('400 yen', 'Salah: これは ふつうの 1回の 料金です。'), ('300 yen', 'Salah: 3,500円÷10回です。'), ('3.500 yen', 'Salah: これは 10回分 ぜんぶの 値段です。')])]
pk = P['ft20']; g = [i for i, q in enumerate(pk['soal']) if q['sec'] == 'reading' and 'そうじ' in norm(q['fl']['j'])]
if len(g) == 2:
    for i, q in zip(g, pq): q['fl'] = json.loads(json.dumps(pool)); q['pid'] = pk['soal'][i].get('pid', 0); q['baru_dedup'] = 1; pk['soal'][i] = q
    n += 1
# pertanyaan dokkai yang sama di paket berbeda (pamflet beda) → beri konteks judul pamflet pada kemunculan berikutnya
lihat = {}
for pk in T['paket']:
    for q in pk['soal']:
        if q['sec'] != 'reading' or not q.get('fl'): continue
        k = norm(q['q'])
        judul = re.sub(r'\[[^\]]*\]', '', q['fl']['j']).strip()
        if k in lihat and lihat[k] != pk['id'] and not q['q'].startswith('「'):
            q['q'] = f"「{judul}」で、{q['q']}"; n += 1
        else: lihat.setdefault(k, pk['id'])
json.dump(T, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('perubahan:', n)
