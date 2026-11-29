#!/usr/bin/env python3
"""Ganti soal kembar & soal yang jawabannya ada di teks soal pada Full Test.
Jalankan SETELAH tools/build-fulltest.mjs (aman diulang; urutan paket tidak berubah)."""
import json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
T = json.load(open('data/jft/tryout.json', encoding='utf-8'))
P = {p['id']: p for p in T['paket']}

def ganti(pid, no, q, o, a, n, **x):
    lama = P[pid]['soal'][no - 1]
    baru = {k: v for k, v in lama.items() if k in ('sec', 'pid', 'emo')}
    baru.update(q=q, o=o, a=a, n=n, ref='Shirose (orisinal)', **x)
    assert len(set(o)) == len(o) and 0 <= a < len(o), q
    P[pid]['soal'][no - 1] = baru

def bacaan(pid, no, t, e, j, s, r, f, soal):
    fl = dict(t=t, e=e, j=j, s=s, r=r, f=f)
    for i, (q, o, a, n) in enumerate(soal):
        assert P[pid]['soal'][no - 1 + i]['sec'] == 'reading'
        ganti(pid, no + i, q, o, a, n, fl=fl)

bacaan('ft20', 41, 'memo', '📝', 'でんわ メモ', 'じむしょ', [['だれから', 'ぎんこうの はやしさん'], ['なんじ', '11:30'], ['ようじ', 'しょるいが 1まい たりない']], 'あした 3じまでに もって きて ください', [
    ('はやしさんは どうして でんわを しましたか。', ['しょるいが たりないから', 'おくれるから', 'やすみだから', 'おかねを かえすから'], 0, 'Ada satu dokumen yang kurang.'),
    ('いつまでに もって いきますか。', ['きょうの 11じはん', 'あしたの 11じはん', 'あしたの 3じ', 'きょうの 3じ'], 2, 'Paling lambat besok jam 3.')])
bacaan('ft20', 39, 'event', '🧹', 'まちの そうじ', 'さくらまち', [['日', '6月 8日（日）'], ['あつまる', '午前 8:00 えきの まえ'], ['もちもの', 'てぶくろ'], ['雨', 'つぎの 日よう日']], 'ごみぶくろは こちらで よういします', [
    ('じぶんで もって いく ものは なんですか。', ['てぶくろ', 'ごみぶくろ', 'たべもの', 'おかね'], 0, 'Yang dibawa sendiri sarung tangan; kantong sampah disediakan.'),
    ('雨の ときは どう しますか。', ['ちゅうし', 'つぎの 日よう日に する', '午後に する', 'かさを さして する'], 1, 'Dipindah ke hari Minggu berikutnya.')])
bacaan('ft19', 43, 'guide', '💊', 'くすりの のみかた', 'いぐすり', [['あさ', 'のまない'], ['ひる', '2じょう'], ['よる', '2じょう'], ['ちゅうい', 'おさけと いっしょに のまない']], 'しょくじの まえに のんで ください', [
    ('この くすりは いつ のみますか。', ['あさと ひるの しょくじの まえ', 'ひると よるの しょくじの まえ', 'ひると よるの しょくじの あと', 'ねる まえだけ'], 1, 'Siang dan malam, sebelum makan.'),
    ('いっしょに のんでは いけない ものは なんですか。', ['みず', 'おちゃ', 'おさけ', 'ぎゅうにゅう'], 2, 'Tidak boleh diminum bersama alkohol.')])
bacaan('ft19', 41, 'mail', '✉️', 'メール', 'かいしゃの せんぱいより', [['件名', 'あしたの しごと'], ['ほんぶん', 'あしたは そとで しごとを します。8じに かいしゃの まえに 来て ください。ひるごはんは かいしゃが よういします。のみものは じぶんで もって きて ください。']], 'こばやし', [
    ('あした 8じに どこへ 行きますか。', ['えきの まえ', 'かいしゃの まえ', 'こばやしさんの いえ', 'しょくどう'], 1, 'Jam 8 di depan kantor.'),
    ('じぶんで もって いく ものは なんですか。', ['ひるごはん', 'のみもの', 'どうぐ', 'なにも ない'], 1, 'Makan siang disediakan, minuman bawa sendiri.')])

# jawaban sama persis dengan teks soal
ganti('ft03', 13, '病院[びょういん]で 医者[いしゃ]：「今日[きょう]はどうしましたか。」\n患者[かんじゃ]：「（　）」',
      ['きのうから のどが 痛[いた]いんです。', 'どうぞ お大事[だいじ]に。', '病院[びょういん]は 9時[じ]からです。', 'いいえ、けっこうです。'], 0,
      'Dokter menanyakan keluhan, jadi pasien menjelaskan gejalanya.')
ganti('ft20', 16, '会社[かいしゃ]で A：「お先[さき]に失礼[しつれい]します。」\nB：「（　）」',
      ['いってらっしゃい。', 'お疲[つか]れさまでした。', 'お帰[かえ]りなさい。', 'はじめまして。'], 1,
      'Jawaban untuk orang yang pulang lebih dulu: お疲れさまでした.')

json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('ok')
