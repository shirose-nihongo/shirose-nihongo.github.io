#!/usr/bin/env python3
"""Tulis ulang percakapan choukai JFT yang berpola: 9–12 giliran, ada informasi pengecoh, jawaban tetap sama.
Slot diambil dari dialog asli di origin/main. Audio baru berakhiran -r.mp3. Idempoten dan bisa dilanjutkan.
Pakai: VV_PORTS=50021,50022 python3 -I tools/jft_dialog_standar.py [--cek] ; lalu node tools/build-tryout-index.mjs"""
import json, multiprocessing as mp, os, re, subprocess, sys

AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
sys.path.insert(0, os.path.join(AKAR, 'tools'))
import jft_dialog_panjang as P

os.chdir(AKAR)
class Baris:
    rx = re.compile(r'^(?:([男女])：|（アナウンス）)(.*)$')

    def match(self, b):
        m = self.rx.match(b)
        return m and Hasil(m.group(1) or '女', m.group(2))


class Hasil(tuple):
    def __new__(cls, *g):
        return super().__new__(cls, g)

    def groups(self):
        return tuple(self)


BARIS = Baris()
ATURAN = []


def pola(rx):
    def daftar(f):
        ATURAN.append((re.compile(rx + '$'), f))
        return f
    return daftar


def s(teks, *isi):
    """'A:…|B:…' -> daftar baris; A = pembicara pertama di dialog asli."""
    return [(x[0], x[2:]) for x in teks.split('|')]


@pola(r'スーパーに 行く ついでに、(.+?)を 買って きて。\|.+?だね。(.+?)も 買おうか。\|ううん、.+?は うちに あるから いらない。(.+?)を お願い。\|.*')
def belanja(a, b, c):
    return s(f'A:ねえ、今 ちょっと いい？|B:うん、何？|A:スーパーに 行く ついでに、{a}を 買って きて。'
             f'|B:いいよ。帰りに 寄る つもりだったんだ。{a}だね。{b}も 買おうか。|A:{b}？ ちょっと 待って。れいぞうこを 見るね。|B:うん。'
             f'|A:ううん、{b}は うちに まだ あるから いらない。それより、{c}を お願い。もう ないの。|B:わかった。ほかには？'
             f'|A:それだけで いいよ。|B:じゃあ、{a}と {c}だね。行って きます。|A:ありがとう。気を つけてね。')


@pola(r'あしたの 天気は、午前は (.+?)で、午後は (.+?)だって。\|私が 出かけるのは (午前|午後)だから、(.+?)を 持って 行く。')
def cuaca(w1, w2, t, barang):
    lain = '午後' if t == '午前' else '午前'
    return s(f'A:ねえ、あした 出かけるんだよね。|B:うん、友だちと 会うの。|A:あしたの 天気、見た？|B:ううん、まだ。どうだった？'
             f'|A:午前は {w1[:-1] + "くて" if w1.endswith("い") else w1 + "で"}、午後は {w2}{"って" if w2.endswith("い") else "だって"}。|B:そうなんだ。|A:何時ごろ 出かけるの？'
             f'|B:さいしょは {lain}の つもりだったけど、友だちに 用事が できて、{t}に なったの。|A:じゃあ、どうする？'
             f'|B:私が 出かけるのは {t}だから、{barang}を 持って 行く。|A:うん、その ほうが いいね。')


@pola(r'パーティーに 何人 来ますか。\|はじめは (.+?)でしたが、(.+?)が 来られなく なりました。でも、(.+?) 増えました。\|.*')
def pesta(n, m, k):
    return s(f'A:お疲れさまです。パーティーの ことで、ちょっと いいですか。|B:はい、何でしょうか。|A:店に 人数を 知らせたいんです。パーティーに 何人 来ますか。'
             f'|B:ちょっと 待って ください。メモを 見ますね。|A:はい、お願いします。|B:はじめは {n}でしたが、{m}が 来られなく なりました。でも、{k} 増えました。'
             f'|A:来られない 人は、どうしたんですか。|B:急な 仕事が 入ったそうです。|A:そうですか。料理は どうしますか。|B:料理は 来る 人の 数だけ 頼みましょう。'
             f'|A:わかりました。じゃあ、店に 電話します。|B:よろしく お願いします。')


@pola(r'お知らせです。当店は、((?:土|日)曜日)は (.+?)から (.+?)まで 営業して います。(.+?)は お休みです。')
def toko(hari, a, b, libur):
    return [('A', f'本日も ご来店、ありがとうございます。お客様に 営業時間を お知らせします。当店は、平日は 午前9時から 午後9時まで 営業して います。'),
            ('A', f'{hari}は {a}から {b}まで 営業して います。平日とは 時間が ちがいますので、ご注意ください。'),
            ('A', f'また、{libur}は お休みです。'),
            ('A', '1階の 食品売り場と 2階の レストランも、同じ 日が お休みです。'),
            ('A', 'どうぞ ゆっくり お買い物を お楽しみください。')]


@pola(r'(.+?)さんは いらっしゃいますか。\|.+?は 今 外出して います。(.+?)ごろ 戻ります。\|それでは、(.+?)に また お電話します。\|.*')
def telepon(nama, t1, t2):
    return s(f'B:お電話 ありがとうございます。さくら工業でございます。|A:いつも お世話に なって います。東京商事の 中村です。|B:中村様、いつも お世話に なって います。'
             f'|A:{nama}さんは いらっしゃいますか。|B:申し訳ありません。{nama}は 今 外出して います。{t1}ごろ 戻ります。|A:そうですか。'
             f'|B:戻りましたら、こちらから お電話しましょうか。|A:いえ、{t1}ごろは 私が 会議なんです。|B:そうですか。'
             f'|A:それでは、{t2}に また お電話します。|B:かしこまりました。{nama}に 伝えて おきます。|A:よろしく お願いします。失礼します。')


@pola(r'レポートは いつまでに 出せば いいですか。\|本当は (.+?)までですが、(.+?)ので、(.+?)まで 待ちます。\|.*')
def laporan(d1, alasan, d2):
    return s(f'A:先生、今、よろしいですか。|B:はい、どうしましたか。|A:レポートの ことで 質問が あるんですが。|B:何ですか。'
             f'|A:レポートは いつまでに 出せば いいですか。|B:本当は {d1}までですが、{alasan}ので、{d2}まで 待ちます。'
             f'|A:そうですか。メールで 送っても いいですか。|B:いいえ、紙で 出して ください。研究室の 前の はこに 入れて ください。'
             f'|A:{d2}ですね。わかりました。|B:名前を 書くのを 忘れないで くださいね。|A:はい。ありがとうございます。')


@pola(r'この 部屋は (.+?)で、駅から 歩いて (.+?)です。あの 部屋は (.+?)で、(.+?)です。\|私は (.+?)ほうが いいです。\|.*')
def kamar(h1, j1, h2, j2, mau):
    return s(f'A:いらっしゃいませ。部屋を おさがしですか。|B:はい。一人で 住む 部屋を さがして います。|A:では、この 二つは いかがですか。'
             f'この 部屋は {h1}で、駅から 歩いて {j1}です。あの 部屋は {h2}で、{j2}です。|B:どちらも 広さは 同じですか。'
             f'|A:はい、同じです。どちらも 南向きで、明るいですよ。|B:そうですか。うーん。|A:お客様は、何が いちばん 大切ですか。'
             f'|B:私は {mau}ほうが いいです。|A:では、それに しますか。|B:はい、それに します。|A:ありがとうございます。こちらに お名前を お願いします。')


@pola(r'来週、打ち合わせを したいんですが。(.+?)か、(.+?)は どうですか。\|(.+?)は (.+?)。(.+?)なら 大丈夫です。\|じゃあ、.*')
def rapat_(a, b, c, alasan, d):
    return s(f'A:お疲れさまです。今、ちょっと いいですか。|B:はい、何でしょうか。|A:来週、打ち合わせを したいんですが。{a}か、{b}は どうですか。'
             f'|B:ちょっと 待って ください。予定を 見ます。|A:はい。時間は 一時間ぐらいです。|B:{c}は {alasan}。{d}なら 大丈夫です。'
             f'|A:場所は いつもの 会議室で いいですか。|B:はい、いいですよ。|A:じゃあ、{d}に しましょう。'
             f'|B:わかりました。何か 用意する ものは ありますか。|A:資料は 私が 持って 行きます。|B:ありがとうございます。')


@pola(r'(.+?)は (.+?)に 行けば いいですか。\|いいえ、(.+?)ので、(.+?)に 変わりました。\|.*')
def jadwal(acara, t1, alasan, t2):
    return s(f'A:すみません、あしたの {acara}の ことで 聞きたいんですが。|B:はい、何ですか。|A:{acara}は {t1}に 行けば いいですか。'
             f'|B:いいえ、{alasan}ので、{t2}に 変わりました。|A:えっ、そうなんですか。知りませんでした。|B:けさ、メールが 来ましたよ。'
             f'|A:すみません、まだ 見て いませんでした。場所も 変わりましたか。|B:いいえ、場所は 同じです。|A:持って 行く ものは ありますか。'
             f'|B:ペンと ノートを 持って 来て ください。|A:わかりました。ありがとうございます。')


@pola(r'(.+?)、手伝おうか。(.+?)から 始める？\|ううん、まず (.+?)の。そのあとで (.+?)。それから (.+?)よ。\|.*')
def bantu(kerja, salah, a, b, c):
    return s(f'A:ねえ、何を して いるの。|B:{kerja}の じゅんびを して いるところ。|A:{kerja}、手伝おうか。|B:ありがとう。たすかる。'
             f'|A:じゃあ、{salah}から 始める？|B:ううん、まず {a}の。そのあとで {b}。それから {c}よ。'
             f'|A:わかった。ぜんぶ いっしょに やる？|B:うん。私も すぐ 行くから、さきに 始めて いて。|A:オッケー。終わったら お茶を 飲もうね。|B:いいね。')


@pola(r'(かん|びん|しんぶん|ペットボトル)は いつ 出しますか。\|(.+?) 朝です。(.+?)、出して ください。\|(.+?)では ないんですね。\|はい、.*')
def sampah(benda, hari, cara, bukan):
    return s(f'A:おはようございます。先週 ひっこして 来た ばかりで、ごみの ことを 聞きたいんですが。|B:ああ、おはようございます。何ですか。'
             f'|A:{benda}は いつ 出しますか。|B:{hari} 朝です。{cara}、出して ください。|A:{bukan}では ないんですね。'
             f'|B:はい、{bukan}は ほかの ごみの 日です。|A:場所は ここで いいですか。|B:ええ、アパートの 前の この 場所です。'
             f'|A:時間は ありますか。|B:朝8時までに 出して ください。前の 日の 夜は だめですよ。|A:わかりました。ありがとうございます。')


@pola(r'すみません、(.+?)は どう 行きますか。\|この 道を まっすぐ 行って、(.+?)の ところを (左|右)に 曲がって ください。(.+?)の 前に あります。\|.*')
def jalan(tujuan, titik, arah, depan):
    return s(f'A:あのう、すみません。|B:はい、何ですか。|A:{tujuan}は どう 行きますか。|B:{tujuan}ですか。ここから 歩いて 10分ぐらいですよ。'
             f'|A:バスに 乗った ほうが いいですか。|B:いいえ、歩いた ほうが はやいです。この 道を まっすぐ 行って、{titik}の ところを {arah}に 曲がって ください。{depan}の 前に あります。'
             f'|A:{titik}を {arah}ですね。|B:ええ。大きい 建物ですから、すぐ わかりますよ。|A:ありがとうございます。|B:いいえ、気を つけて。')


@pola(r'すみません、(.+?)まで 行きたいんですが。\|(.+?)で 乗りかえて ください。.+?では、(.+?)の 電車に 乗って ください。(.+?)は 反対の 方向です。\|.*')
def kereta(tujuan, ganti, benar, salah):
    return s(f'A:すみません、{tujuan}まで 行きたいんですが。|B:はい、{tujuan}ですね。ここから まっすぐ 行く 電車は ありません。|A:そうなんですか。'
             f'|B:{ganti}で 乗りかえて ください。|A:{ganti}ですね。何番線の 電車ですか。|B:{ganti}では、{benar}の 電車に 乗って ください。{salah}は 反対の 方向です。'
             f'|A:時間は どのぐらい かかりますか。|B:30分ぐらいです。|A:きっぷは ここで 買えますか。|B:はい、あちらの 機械で 買えます。|A:{benar}ですね。ありがとうございます。')


@pola(r'あした、(.+?)に 行きませんか。\|(.+?)のも 少し 心配ですが、本当は (.+?)ので、行けないんです。\|.*')
def ajakan(acara, khawatir, alasan):
    return s(f'A:お疲れさまです。|B:あ、お疲れさまです。|A:あした、{acara}に 行きませんか。会社の 人が 何人か 行くんです。|B:あしたですか。いいですね。何時からですか。'
             f'|A:夕方 6時からです。|B:うーん、行きたいんですが…。|A:何か あるんですか。|B:{khawatir}のも 少し 心配ですが、本当は {alasan}ので、行けないんです。'
             f'|A:そうですか。残念です。|B:すみません。また さそって ください。|A:ええ、また 今度。')


@pola(r'すみません、(.+?)は いくらですか。\|.+?は 一つ (.+?)です。(.+?)は 一つ (.+?)です。\|じゃあ、.+?を (.+?)と、.+?を (.+?) ください。')
def harga(a, p1, b, p2, n1, n2):
    return s(f'A:すみません、{a}は いくらですか。|B:いらっしゃいませ。{a}は 一つ {p1}です。{b}は 一つ {p2}です。|A:どちらも 新しいですか。'
             f'|B:はい、きょう 入った ばかりです。|A:そうですか。うちは 家族が 多いから…。|B:たくさん いかがですか。'
             f'|A:じゃあ、{a}を {n1}と、{b}を {n2} ください。|B:はい。ふくろは いりますか。|A:いいえ、持って います。|B:ありがとうございます。少々 お待ちください。')


def tulis_pola(dialog):
    """dialog = [(男|女, teks)] asli -> versi panjang, atau None kalau polanya tidak dikenal."""
    gabung = '|'.join(t for _, t in dialog)
    for rx, f in ATURAN:
        m = rx.match(gabung)
        if m:
            a = dialog[0][0]
            siapa = {'A': a, 'B': '女' if a == '男' else '男'}
            return [(siapa[x], t) for x, t in f(*m.groups())]


TANGAN = 'tools/jft-dialog-tulis.json'   # {dialog asli: [[baris pembuka], [baris penutup]]}


def tulis(dialog):
    hasil = tulis_pola(dialog)
    if hasil or not os.path.exists(TANGAN):
        return hasil
    d = json.load(open(TANGAN, encoding='utf-8')).get('|'.join(t for _, t in dialog))
    if d:
        a = dialog[0][0]
        siapa = {'A': a, 'B': '女' if a == '男' else '男'}
        buka, tutup = ([(siapa[x[0]], x[2:]) for x in bagian] for bagian in d)
        return buka + list(dialog) + tutup


def main():
    T = json.load(open(P.TRY, encoding='utf-8'))
    M = json.loads(subprocess.run(['git', 'show', 'origin/main:' + P.TRY], capture_output=True, check=True).stdout)
    dengar = lambda x: [q for p in x['paket'] for q in p['soal'] if q['sec'] == 'listening']
    asli_nas = open(P.NAS, encoding='utf-8').read()
    N = json.loads(asli_nas)
    naskah = {it['audio']: it for it in N['sections'][0]['items']}
    jobs, lama, sisa = [], [], 0
    for q, m in zip(dengar(T), dengar(M), strict=True):
        if q['audio'].endswith('-r.mp3') and os.path.exists(q['audio']):
            continue
        dialog = [BARIS.match(b).groups() for b in m['say'].split('\n') if BARIS.match(b)]
        baru = tulis(dialog) if dialog else None
        if not baru:
            sisa += 1
            continue
        baris = q['say'].split('\n')
        pos = [i for i, b in enumerate(baris) if BARIS.match(b)]
        q['say'] = '\n'.join(baris[:pos[0]] + [f'{x}：{t}' for x, t in baru] + baris[pos[-1] + 1:])
        it = naskah[q['audio']]
        it['voices'] = {'M': 'sourin', 'F': 'goki', **it['voices']}
        path = re.sub(r'(-d|-p)?\.mp3$', '-r.mp3', q['audio'])
        it['script'] = [{'s': 'M' if x == '男' else 'F', 't': t} for x, t in baru]
        jobs.append((path, [(it['voices'][l['s']], l['t']) for l in it['script']]))
        lama.append(q['audio'])
        q['audio'] = it['audio'] = path
    print(f'ditulis ulang: {len(jobs)}, belum: {sisa}')
    if '--cek' in sys.argv:
        for _, g in jobs[::90]:
            print(' / '.join(t for _, t in g))
        return
    port = os.environ.get('VV_PORTS', '50021').split(',')
    antre = mp.Queue()
    for x in port:
        antre.put(x)
    with mp.Pool(len(port), P.mulai_pekerja, (antre,)) as pool:
        for i, _ in enumerate(pool.imap(P.rekam, jobs, chunksize=8), 1):
            if i % 50 == 0:
                print(f'{i}/{len(jobs)}', flush=True)
    with open(P.TRY, 'w', encoding='utf-8') as f:
        json.dump(T, f, ensure_ascii=False, separators=(',', ':'))
    with open(P.NAS, 'w', encoding='utf-8') as f:
        json.dump(N, f, ensure_ascii=False, **({'indent': 1} if '\n  ' in asli_nas[:200] else {'separators': (',', ':')}))
    for x in lama:
        if os.path.exists(x):
            os.remove(x)


if __name__ == '__main__':
    main()
