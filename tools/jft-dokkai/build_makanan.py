#!/usr/bin/env python3
"""Tambah pamflet makanan/toko/email baru (lebih susah & mengecoh) ke Dokkai di data/jft/tryout.json.
Sumber: tools/jft-dokkai/src/makanan-*.json (45 pamflet × 2 soal). Tiap pamflet diberi 2 baris pengisi formal berkanji N3 (noise, bukan jawaban)
dan menggantikan satu grup 2-soal dokkai di paket ft01–ft45 (1 per paket). Idempoten (penanda 'mk').
Sesudahnya jalankan: python3 -I tools/jft_dokkai_kanji.py  (umpan + furigana kanji hafalan)
Pakai: python3 -I tools/jft-dokkai/build_makanan.py"""
import copy, glob, json, os, sys
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FORMAL = [
 ("ご案内", "詳細は下記のとおりです。関係する方は必ず目を通してください。"),
 ("お知らせ", "平素よりご利用いただき、誠にありがとうございます。以下の内容を必ずご確認ください。"),
 ("お願い", "掲載している内容を十分に確認し、間違いのないように御注意ください。"),
 ("はじめに", "内容をよくお読みのうえ、ご理解とご協力をお願いいたします。"),
 ("概要", "皆様に安心して利用していただくため、重要な事項を次のとおりまとめました。"),
 ("補足", "不明な点があれば、遠慮なく確認してください。よろしくお願いいたします。"),
 ("その他", "皆様の御意見や御要望は、今後の改善の参考にさせていただきます。"),
 ("用件", "次の件について連絡します。内容を確認のうえ、適切に対応してください。"),
 ("お問い合わせ", "不明な点がある場合は、担当の係員まで遠慮なくお尋ねください。"),
 ("注意事項", "周囲の方の迷惑にならないよう、各自で責任を持って行動してください。"),
 ("個人情報", "お預かりした個人情報は適切に管理し、目的以外には使用いたしません。"),
]
spec = []
for f in sorted(glob.glob(os.path.join(root, 'tools/jft-dokkai/src/makanan-*.json'))): spec += json.load(open(f, encoding='utf-8'))
path = os.path.join(root, 'data/jft/tryout.json'); T = json.load(open(path, encoding='utf-8'))
def buat(i, fx):
    r = [list(x) for x in fx['r']]
    n1, n2 = FORMAL[(i * 3) % 11], FORMAL[(i * 3 + 5) % 11]
    r = [list(n1)] + r[:len(r) // 2 + 1] + [list(n2)] + r[len(r) // 2 + 1:]
    fl = {'t': fx['t'], 'e': fx['e'], 'j': fx['j'], 's': fx['s'], 'r': r, 'f': fx['f'], 'n3': 1}
    out = []
    for k, q in enumerate(fx['q']):
        opsi = [(q['a'][0], q['a'][1], 'Benar. ' + q['n'])] + [tuple(d) for d in q['d']]
        assert len(opsi) == 4 and len({o[0] for o in opsi}) == 4, (fx['j'], q['q'])
        pos = (i * 3 + k * 2) % 4; susun = opsi[1:]; susun.insert(pos, opsi[0])
        out.append({'sec': 'reading', 'q': q['q'], 'o': [o[0] for o in susun], 'a': pos, 'n': q['n'], 'ref': 'Shirose (orisinal)', 'mk': 1,
                    'penjelasan': {'benar': q['n'], 'opsi': [{'teks': o[0], 'arti': o[1], 'kenapa': o[2]} for o in susun]}, 'fl': copy.deepcopy(fl), 'lv': 'A2'})
    return out
paket = {p['id']: p for p in T['paket']}
target = [f'ft{n:02d}' for n in range(45, 0, -1)][:len(spec)]
gagal = 0; sudah = 0; dipasang = 0
for i, (pid, fx) in enumerate(zip(target, spec)):
    p = paket.get(pid)
    if not p: gagal += 1; continue
    if any(q.get('mk') for q in p['soal']): sudah += 1; continue
    idx = [j for j, q in enumerate(p['soal']) if q['sec'] == 'reading']
    grup, tmp = [], []
    for j in idx:
        if tmp and p['soal'][j]['fl']['j'] == p['soal'][tmp[0]]['fl']['j']: tmp.append(j)
        else:
            if tmp: grup.append(tmp)
            tmp = [j]
    grup.append(tmp)
    grup = [g for g in grup if len(g) == 2 and p['soal'][g[0]]['fl']['t'] != 'mail'] or [g for g in grup if len(g) == 2]
    g = grup[i % len(grup)]
    baru = buat(i, fx)
    for j, q in zip(g, baru): q['pid'] = p['soal'][j].get('pid', 0); p['soal'][j] = q
    dipasang += 1
for p in T['paket']:
    for q in p['soal']:
        assert 0 <= q['a'] < len(q['o']) and len(set(q['o'])) == len(q['o']), (p['id'], q['q'])
        if q['sec'] == 'reading': assert [o['teks'] for o in q['penjelasan']['opsi']] == q['o'], (p['id'], q['q'])
json.dump(T, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'pamflet baru {len(spec)} · dipasang {dipasang} paket · sudah ada {sudah} · gagal {gagal}')
