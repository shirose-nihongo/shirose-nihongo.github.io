"""Choukai: pertanyaan tidak boleh cuma mengandalkan nada naik (VOICEVOX tidak bisa diatur),
jadi diberi か/の. Pakai: python3 nada.py (pratinjau) | python3 nada.py terapkan"""
import json, re, sys, collections
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / 'jlpt'
SUDAH = r'(か|の|かな|かしら|っけ|かね)$'

def ubah(k):
    """Satu kalimat tanya (diakhiri ？) -> bentuk berpartikel."""
    awal = re.match(r'^[1-4１-４]、', k)
    awal = awal.group(0) if awal else ''
    s = k[len(awal):].rstrip('？?').rstrip(' 　')
    if re.search(SUDAH, s):
        return k
    if re.search(r'(です|ます|でした|ました|ません|ませんでした|でしょうか)$', s):
        s += 'か'
    elif re.search(r'(でしょう|でしょ|だろう)$', s):
        return awal + re.sub(r'でしょ$', 'でしょう', s) + 'ね。'
    elif s.endswith('のに'):
        return k
    elif s.endswith('だって'):
        return awal + s + 'ね。'
    elif s.endswith(('いつ', 'そう')) and not s.endswith('どう'):
        s += 'なの'
    elif re.search(r'[読飲死遊呼住休頼選運済]んだ$', s):
        s += 'の'
    elif s.endswith('んだ'):
        s = s[:-2] + 'の'
    elif s.endswith('だ'):
        s = s[:-1] + 'なの'
    elif s.endswith('は'):
        s = s + 'どうなの'
    elif re.search(r'(はどう|どう|いかが)$', s):
        s += ('ですか' if s.endswith('いかが') else 'かな')
    elif s.endswith('じゃない'):
        s += 'の'
    elif re.search(r'(ない)$', s) and not re.search(r'(じゃ|少|危|汚|つまら|もったい|しょうが)ない$', s):
        s += 'かな'   # ajakan: 行かない？ -> 行かないかな？
    elif s.endswith('って'):
        s += 'ことなの'
    elif s.endswith('て'):
        s += 'くれるかな'
    elif re.search(r'[にでがをもへ]$', s):
        return k   # kalimat menggantung: partikel tanya justru jadi tidak wajar
    elif re.search(r'(えば|けば|せば|てば|めば|れば|たら)$', s):
        s += 'どうなの'
    elif re.search(r'(る|う|く|ぐ|す|つ|ぬ|ぶ|む|い|た|ない)$', s) and not re.search(r'(ぐらい|くらい|みたい|きれい|嫌い|きらい|ていねい|会)$', s):
        s += 'の'
    else:
        s += 'なの'
    return awal + s + ('。' if s.endswith('か') else '？')

def hidup(k):
    """Kalimat berita pelaku dialog: beri ね / よ supaya terdengar ngobrol."""
    k = re.sub(r'(楽しい|難しい|大変|よさそう|便利|残念|すごい|きれい)(です)?。$', r'\1\2ね。', k)
    k = re.sub(r'(大丈夫|無理|だめ|大切|おすすめ)(です)。$', r'\1\2よ。', k)
    return re.sub(r'(あります|できます|なります|間に合います|いけます|ありません|できません)。$', r'\1よ。', k)

def teks(t, narator=False):
    bagian = re.split(r'(?<=[。？！?!])', t)
    return ''.join(ubah(b) if re.search(r'[？?]$', b) else (b if narator or len(t) > 35 or 'いいえ' in t else hidup(b)) for b in bagian)

assert ubah('君は？') == '君はどうなの？'
assert ubah('3、これでいいです？') == '3、これでいいですか。'
assert ubah('見た？') == '見たの？'
assert ubah('風邪？') == '風邪なの？'
assert ubah('行くの？') == '行くの？'

idx = json.load(open(ROOT / 'index.json'))
hasil = collections.Counter()
for lv, v in idx['level'].items():
    for m in v['full']:
        if m.get('campuran'):
            continue
        d = json.load(open(ROOT / m['file']))
        n = 0
        for sec in d['sections']:
            for q in sec['items']:
                ck = q.get('ck')
                if not ck:
                    continue
                ganti = {}
                for l in ck['script']:
                    baru = teks(l['t'], l['s'] == 'N')
                    if baru != l['t']:
                        ganti[l['t']] = baru
                        hasil[(l['t'], baru)] += 1
                        l['t'] = baru
                        n += 1
                # teks yang sama di pilihan / penjelasan ikut diubah
                if ganti:
                    def ikut(x):
                        if isinstance(x, str):
                            for a, b in ganti.items():
                                x = x.replace(a, b).replace(re.sub(r'^[1-4１-４]、', '', a), re.sub(r'^[1-4１-４]、', '', b))
                            return x
                        if isinstance(x, list):
                            return [ikut(y) for y in x]
                        if isinstance(x, dict):
                            return {k: ikut(y) for k, y in x.items()}
                        return x
                    for k in ('q', 'opts', 'ex'):
                        q[k] = ikut(q[k])
        if n and sys.argv[1:] == ['terapkan']:
            akhir = re.search(r'\.v(\d+)\.json$', m['file'])
            ver = int(akhir.group(1)) + 1 if akhir else 2
            m['file'] = re.sub(r'(\.v\d+)?\.json$', f'.v{ver}.json', m['file'])
            d['versi'] = ver
            json.dump(d, open(ROOT / m['file'], 'w'), ensure_ascii=False, separators=(',', ':'))
if sys.argv[1:] == ['terapkan']:
    json.dump(idx, open(ROOT / 'index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('kalimat/giliran berubah:', sum(hasil.values()), 'unik:', len(hasil))
for (a, b), n in hasil.most_common(400)[::5]:
    print(b)
