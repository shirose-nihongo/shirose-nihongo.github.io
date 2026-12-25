"""Choukai: pertanyaan pakai か/の, akhiran ね/よ di percakapan, lalu rekam ulang semua (tempo JFT_TEMPO, tanpa nada naik).

Jalankan: VV_PORTS=50021,50022,50023,50024 python3 -I tools/jft_dialog_partikel.py
Aman diulang kalau terputus: JSON baru ditulis setelah semua rekaman jadi.
"""
import json, multiprocessing as mp, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jft_dialog_panjang import NAS, TRY, mulai_pekerja, rekam

# Kalimat tanya tanpa か/の -> bentuk yang tidak bergantung pada nada.
TANYA = """ねえ、今 ちょっと いい|ねえ、今 ちょっと いいですか
うん、何|うん、何なの
ほかには|ほかには 何か あるの
あしたの 天気、見た|あしたの 天気は 見たの
どうだった|どうだったの
じゃあ、どうする|じゃあ、どうするの
ぜんぶ いっしょに やる|ぜんぶ いっしょに やるの
じゃあ、ざいりょうを 切るから 始める|じゃあ、ざいりょうを 切るから 始めるの
じゃあ、ゆかを はくから 始める|じゃあ、ゆかを はくから 始めるの
じゃあ、ふたを しめるから 始める|じゃあ、ふたを しめるから 始めるの
じゃあ、電気を けすから 始める|じゃあ、電気を けすから 始めるの
帰りは おそく なる|帰りは おそく なるの
何時ごろ 帰って くる|何時ごろ 帰って くるの
りんご|りんごも 買うのか
トマト|トマトも 買うのか
パン|パンも 買うのか
とうふ|とうふも 買うのか
卵|卵も 買うのか
お茶|お茶も 買うのか
さかな|さかなも 買うのか
牛乳|牛乳も 買うのか
せっけんは ある|せっけんは あるの
雨が ふりそうだけど、大丈夫|雨が ふりそうだけど、大丈夫なの
ほうちょうは どこに ある|ほうちょうは どこに あるの
ぞうきんは どこに ある|ぞうきんは どこに あるの
どの ぐらい 時間が かかる|どの ぐらい 時間が かかるの
ほかに 何か いる ものは ある|ほかに 何か いる ものは あるの
さいふと けいたいは 持った|さいふと けいたいは 持ったの
帰りは 何時ごろ|帰りは 何時ごろなの
ごみも 出して いく|ごみも 出して いくの
タオルは どこに ある|タオルは どこに あるの
ねえ、今日の 授業、聞いて いた|ねえ、今日の 授業は 聞いて いたの
むずかしい しゅくだいだった|むずかしい しゅくだいだったの
わからなかったら、また 聞いても いい|わからなかったら、また 聞いても いいですか
今度の 週末、映画に 行かない|今度の 週末、映画に 行きませんか
どんな えいがが いい|どんな えいがが いいの
ほかに ほしい ものは ある|ほかに ほしい ものは あるの
じゃあ、これから かぎに 大きい かざりを つけたら|じゃあ、これから かぎに 大きい かざりを つけたら どうですか
何か 聞きたい ことは|何か 聞きたい ことは ありますか
それでも だめなら|それでも だめなら どうしますか
ご注文は|ご注文は 何に しますか
ほかの 人の 服が 入って いた ときは|ほかの 人の 服が 入って いた ときは どうしますか
かぎは どこ|かぎは どこなの
じゃあ、げんかんの はこの 中は|じゃあ、げんかんの はこの 中は どうなの
じゃあ、これからは 同じ 場所に 置いて おいたら|じゃあ、これからは 同じ 場所に 置いて おいたら どうですか
さとうの ない コーヒーは|さとうの ない コーヒーは どうですか
あの 店で 休まない|あの 店で 休みませんか
パンは どこで 買う|パンは どこで 買うの
映画の きっぷは もう 買った|映画の きっぷは もう 買ったの
ほかに 何か する ことは ある|ほかに 何か する ことは あるの
ばんごはんは どうする|ばんごはんは どうするの
保険の カードは 持った|保険の カードは 持ったの
ご飯の ざいりょうは ある|ご飯の ざいりょうは あるの
黒は|黒は ありますか
土曜日の バーベキュー、何を 持って 行けば いい|土曜日の バーベキューは、何を 持って 行けば いいですか
じゃ、紙の お皿は|じゃ、紙の お皿は どうするの
何時に 集まる|何時に 集まるの
京都は どうでした|京都は どうでしたか
花は どこの 店が いい|花は どこの 店が いいですか
ほかに 買う ものは ある|ほかに 買う ものは あるの
お金は このさいふから 出して いい|お金は このさいふから 出して いいの
あしたの やくそく、何時に 家を 出る|あしたの やくそくは、何時に 家を 出るの
持って 行く ものは もう 準備した|持って 行く ものは もう 準備したの
熱は どのぐらい|熱は どのぐらいなの
道具は どこに ある|道具は どこに あるの
袋は いくつ 使う|袋は いくつ 使うの
えっ、何か あった|えっ、何か あったの
どの おかしか、わかる|どの おかしか、わかるの
お金は ある|お金は あるの
あまい ものが いい|あまい ものが いいの
何に する|何に するの
スープには 何を 入れる|スープには 何を 入れるの
肉は あまり 食べない ほうが いい|肉は あまり 食べない ほうが いいですか
パンも 食べる|パンも 食べるの
飲み物を 買って おいて くれる|飲み物を 買って おいて くれませんか
飲み物は 何が いい|飲み物は 何が いいの
じゃあ、お昼は 外で 食べない|じゃあ、お昼は 外で 食べませんか
3日 たっても よくならなかったら|3日 たっても よくならなかったら どうしますか
ねえ、映画を 見に 行かない|ねえ、映画を 見に 行きませんか
何の えいがに する|何の えいがに するの
映画の あとで、どこかに 行く|映画の あとで、どこかに 行くの
ごみは どこ|ごみは どこなの
何を 勉強する|何を 勉強するの
きかいが 何回も 止まった ときは|きかいが 何回も 止まった ときは どうしますか
もし 飲まなかったら|もし 飲まなかったら どうなりますか
じゃ、コップは|じゃ、コップは どうするの
なに|なんなの
今、ちょっと いい|今、ちょっと いいですか
何時ごろ 来られる|何時ごろ 来られるの
ねこが いるけど、大丈夫|ねこが いるけど、大丈夫なの
どんな 話|どんな 話なの
うん、何かあった|うん、何かあったの
何時からだっけ|何時からなの
けいたいの じゅうでんきは|けいたいの じゅうでんきは どうするの"""
TANYA = dict(b.split('|') for b in TANYA.split('\n'))

# Akhiran pernyataan (hanya percakapan dua orang, bukan pengumuman).
PARTIKEL = [(r'(いいです|そうです|大丈夫です|同じです|休みです|んです|からです|までです|あります|できます|かかります|わかった)。$', r'\1よ。'),
            (r'(おきます|行きます|待ちます|いました|てきます)。$', r'\1ね。')]


def ubah(teks, obrolan):
    def satu(m):
        k = m[0].strip()
        if k[-1] in '？?' and k[:-1] in TANYA:
            return m[0].replace(k, TANYA[k[:-1]] + '？')
        if obrolan:
            for pola, ganti in PARTIKEL:
                baru = re.sub(pola, ganti, k)
                if baru != k:
                    return m[0].replace(k, baru)
        return m[0]
    return re.sub(r'[^。？?！!]+[。？?！!]?', satu, teks)


def nama_baru(lama):
    return re.sub(r'-([a-z])\.mp3$', lambda m: f'-{chr(ord(m[1]) + 1)}.mp3', lama)


def main():
    assert ubah('ほかには？', True) == 'ほかには 何か あるの？'
    assert ubah('はい、あります。お願いします。', True) == 'はい、ありますよ。お願いします。'
    T = json.load(open(TRY, encoding='utf-8'))
    asli = open(NAS, encoding='utf-8').read()
    N = json.loads(asli)
    naskah = {it['audio']: it for it in N['sections'][0]['items']}
    soal = [s for p in T['paket'] for s in p['soal'] if s['sec'] == 'listening']
    jobs, ganti = {}, {}
    for s in soal:
        lama = s['audio']
        obrolan = re.search(r'^男[：:]', s['say'], re.M) and re.search(r'^女[：:]', s['say'], re.M)
        s['say'] = '\n'.join(b[:2] + ubah(b[2:], obrolan) if re.match(r'[男女][：:]', b) else b for b in s['say'].split('\n'))
        baru = ganti.setdefault(lama, nama_baru(lama))
        if baru not in jobs:
            it = naskah[lama]
            assert baru != lama and not os.path.exists(baru + '.tmp.mp3'), lama
            for l in it['script']:
                l['t'] = ubah(l['t'], obrolan)
            it['audio'] = baru
            jobs[baru] = [(it['voices'][l['s']], l['t']) for l in it['script']]
        s['audio'] = baru
    antre = mp.Manager().Queue()
    port = os.environ.get('VV_PORTS', '50021').split(',')
    for p in port:
        antre.put(p)
    with mp.Pool(len(port), mulai_pekerja, (antre,)) as pool:
        for i, _ in enumerate(pool.imap_unordered(rekam, jobs.items()), 1):
            if i % 100 == 0:
                print('rekam', i, '/', len(jobs), flush=True)
    json.dump(T, open(TRY, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(N, open(NAS, 'w', encoding='utf-8'), ensure_ascii=False, **({'indent': 1} if '\n  ' in asli[:200] else {'separators': (',', ':')}))
    for lama in ganti:
        if os.path.exists(lama):
            os.remove(lama)
    print('selesai', len(jobs))


if __name__ == '__main__':
    main()
