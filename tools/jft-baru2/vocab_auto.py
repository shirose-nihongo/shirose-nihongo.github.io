# Baca/tulis otomatis dari kosakata Shirose (ir0/ir1) — kalimat pembawa + pengecoh dibuat aturan.
import json, os, random, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KJ = re.compile(r'^[一-鿿々]{2,4}$')
MIRIP = {c: d for a, b in ['日目', '白百', '力刀', '土士', '末未', '午牛', '休体', '先光', '明朝', '待持', '間聞', '問間', '買売', '読続', '話語', '校高', '使便', '働動', '住注', '洋羊', '理里', '歩步', '工江', '買貿', '会合', '電雷', '図回', '作昨', '交校', '店庄', '安女', '外分', '病痛', '館官', '宿夜', '貸資', '借惜', '送迷', '近折', '遠速', '堂当', '紙低', '切功', '校板', '族旅', '族施', '族放', '室空', '階皆', '乗垂', '試誠', '頭顔', '料科', '決快', '通道', '近斤', '代伐', '終絡', '持侍', '地他', '池他', '洗先', '週周', '曜躍', '勉免', '強弱', '族旅', '商商', '材村', '材才', '木本', '本体', '休木', '体本', '字学', '字子', '学字', '客容', '客室', '室至', '発登', '度席', '席度', '新親', '親新', '来束', '束来', '乗来', '予矛', '予子', '定走', '定足', '宅宇', '宅毛', '建健', '健建', '連運', '運連', '運軍', '軍運', '研研', '究空', '究九', '調週', '調周', '調謁', '婦帰', '帰婦', '歳成', '成城', '城成', '機幾', '械戒', '観勧', '勧観', '験険', '険験', '検険', '検験', '険検', '税説', '説税', '税脱', '報幸', '幸報', '辞舌', '辞話'] for c, d in ((a, b), (b, a))}
FR_B = ['「ここに【{k}】と 書いて あります。」', '「きのう【{k}】の ことを 聞きました。」', '「【{k}】に ついて 先生に 聞きます。」', '「これは【{k}】の ことです。」']
FR_T = ['「ここに【{y}】と 書いて あります。」', '「きのう【{y}】の ことを 聞きました。」', '「【{y}】に ついて 先生に 聞きます。」', '「これは【{y}】の ことです。」']
def mut(y, R):
    out = set(); VD = {'か': 'が', 'き': 'ぎ', 'く': 'ぐ', 'け': 'げ', 'こ': 'ご', 'さ': 'ざ', 'し': 'じ', 'す': 'ず', 'せ': 'ぜ', 'そ': 'ぞ', 'た': 'だ', 'て': 'で', 'と': 'ど', 'は': 'ば', 'ひ': 'び', 'へ': 'べ', 'ほ': 'ぼ',
                       'が': 'か', 'ぎ': 'き', 'ぐ': 'く', 'げ': 'け', 'ご': 'こ', 'ざ': 'さ', 'じ': 'し', 'ず': 'す', 'ぜ': 'せ', 'ぞ': 'そ', 'だ': 'た', 'で': 'て', 'ど': 'と', 'ば': 'は', 'び': 'ひ', 'べ': 'へ', 'ぼ': 'ほ'}
    for i, ch in enumerate(y):
        if ch in VD: out.add(y[:i] + VD[ch] + y[i + 1:])
    for i in range(1, len(y)):
        if y[i] == 'う' and y[i - 1] in 'おこそとのほもよろごぞどぼょ': out.add(y[:i] + y[i + 1:])
        if y[i - 1] in 'おこそとのほもろごぞどぼ' and y[i] != 'う' and y[i] not in 'ゃゅょっ': out.add(y[:i] + 'う' + y[i:])
    return [o for o in out if o != y and o]
def load(used):
    W = []
    for l in ('ir0', 'ir1', 'ir2'):
        for w in json.load(open(os.path.join(ROOT, f'data/kosakata-{l}.json'), encoding='utf-8')):
            k, y = w['kata'], w['kana']
            if KJ.match(k) and len(set(k)) == len(k) and not w['arti'][:1].isupper() and not ({'KD','KS','KV'} & set(w.get('pos') or [])) and re.fullmatch(r'[ぁ-ん]+', y) and k not in used and len(y) >= 3: W.append((k, y, w['arti']))
    seen = set(); out = []
    for x in W:
        if x[0] not in seen: seen.add(x[0]); out.append(x)
    random.Random(7).shuffle(out); return out
def banks(used):
    B, T = [], []
    for k, y, ar in load(used):
        R = random.Random(hash(k) & 0xffff + 1); R = random.Random(sum(map(ord, k)))
        m = mut(y, R)
        if len(m) >= 3 and not any(x for x in m if 'ょう' in x and False):
            R.shuffle(m); B.append((k, y, m[:3], R.choice(FR_B).format(k=k), ar))
        cs = [i for i, c in enumerate(k) if c in MIRIP]
        if cs:
            ng = []
            for i in cs[:3]:
                w = k[:i] + MIRIP[k[i]] + k[i + 1:]
                if w != k and w not in ng: ng.append(w)
            if len(cs) >= 2 and len(ng) < 3:
                w = ''.join(MIRIP.get(c, c) for c in k)
                if w != k and w not in ng: ng.append(w)
            if len(ng) >= 3: T.append((k, y, ng[:3], R.choice(FR_T).format(y=y), ar))
    return B, T
if __name__ == '__main__':
    B, T = banks(set()); print(len(B), len(T)); print(B[:3], T[:3])
