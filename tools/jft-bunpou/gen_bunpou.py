"""Soal BUNPOU (pilih pola/bentuk yang tepat, pengecoh menggoda) dari materi bunpou-ir0/ir1/ir2.
Pengganti soal 'ekspresi bergambar' dan 'pilih yang artinya sama' di Full Test."""
import random, json, os, sys, re, copy
sys.path.insert(0, os.path.dirname(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'jft-dokkai'))
from conj import V
import furi
fu = furi.fu

def fw(s): return s
# ================= leksikon verba (bermarkup) : (dict, grup, arti, [awalan objek])
VL = [
 ('書[か]く', 1, 'menulis', ['ここに 名前[なまえ]を', 'ノートに 日本語[にほんご]を']), ('聞[き]く', 1, 'mendengar/bertanya', ['先生[せんせい]の 話[はなし]を', 'ラジオを']),
 ('行[い]く', 1, 'pergi', ['病院[びょういん]へ', '友[とも]だちと 京都[きょうと]へ']), ('歩[ある]く', 1, 'berjalan', ['駅[えき]まで', '公園[こうえん]の 中[なか]を']),
 ('働[はたら]く', 1, 'bekerja', ['工場[こうじょう]で', '工場[こうじょう]の 中[なか]で']), ('泳[およ]ぐ', 1, 'berenang', ['プールで', '海[うみ]で']),
 ('急[いそ]ぐ', 1, 'bergegas', ['時間[じかん]が ないので', '駅[えき]まで']), ('脱[ぬ]ぐ', 1, 'melepas (pakaian)', ['部屋[へや]で くつを', 'ここで 上着[うわぎ]を']),
 ('飲[の]む', 1, 'minum', ['この 薬[くすり]を', '牛乳[ぎゅうにゅう]を']), ('読[よ]む', 1, 'membaca', ['この 本[ほん]を', '日本語[にほんご]の 新聞[しんぶん]を']),
 ('休[やす]む', 1, 'beristirahat', ['少[すこ]し ここで', '会社[かいしゃ]を']), ('呼[よ]ぶ', 1, 'memanggil', ['友[とも]だちを', 'タクシーを']),
 ('遊[あそ]ぶ', 1, 'bermain', ['公園[こうえん]で', '友[とも]だちと']), ('待[ま]つ', 1, 'menunggu', ['ここで', 'バスを']),
 ('持[も]つ', 1, 'membawa', ['かさを', '重[おも]い 荷物[にもつ]を']), ('使[つか]う', 1, 'memakai', ['この パソコンを', '辞書[じしょ]を']),
 ('買[か]う', 1, 'membeli', ['パンを', '新[あたら]しい くつを']), ('会[あ]う', 1, 'bertemu', ['駅[えき]で 友[とも]だちに', '先生[せんせい]に']),
 ('習[なら]う', 1, 'belajar (dari guru)', ['先生[せんせい]に 日本語[にほんご]を', '友[とも]だちに ギターを']), ('手伝[てつだ]う', 1, 'membantu', ['母[はは]の 仕事[しごと]を', '友[とも]だちの 引[ひ]っ越[こ]しを']),
 ('話[はな]す', 1, 'berbicara', ['先生[せんせい]に', '日本語[にほんご]で']), ('貸[か]す', 1, 'meminjamkan', ['友[とも]だちに 本[ほん]を', '弟[おとうと]に 自転車[じてんしゃ]を']),
 ('消[け]す', 1, 'mematikan', ['部屋[へや]の 電気[でんき]を', 'テレビを']), ('帰[かえ]る', 1, 'pulang', ['まっすぐ うちへ', '会社[かいしゃ]から']),
 ('入[はい]る', 1, 'masuk', ['この 部屋[へや]に', 'おふろに']), ('乗[の]る', 1, 'naik', ['バスに', '駅[えき]で 電車[でんしゃ]に']),
 ('走[はし]る', 1, 'berlari', ['公園[こうえん]を', '駅[えき]まで']), ('作[つく]る', 1, 'membuat', ['晩[ばん]ごはんを', '友[とも]だちの ために ケーキを']),
 ('取[と]る', 1, 'mengambil', ['この 荷物[にもつ]を', '写真[しゃしん]を']), ('分[わ]かる', 1, 'mengerti', ['この 問題[もんだい]の 答[こた]えが', '先生[せんせい]の 説明[せつめい]が']),
 ('食[た]べる', 2, 'makan', ['朝[あさ]ごはんを', 'ここで お弁当[べんとう]を']), ('見[み]る', 2, 'melihat', ['この 映画[えいが]を', 'テレビで ニュースを']),
 ('起[お]きる', 2, 'bangun', ['六時[ろくじ]に', '早[はや]く']), ('寝[ね]る', 2, 'tidur', ['ベッドで', 'ゆっくり']),
 ('着[き]る', 2, 'memakai (baju)', ['寒[さむ]いので コートを', '上着[うわぎ]を']), ('教[おし]える', 2, 'mengajar', ['友[とも]だちに 日本語[にほんご]を', '子[こ]どもに 英語[えいご]を']),
 ('覚[おぼ]える', 2, 'menghafal', ['新[あたら]しい ことばを', '漢字[かんじ]を']), ('忘[わす]れる', 2, 'lupa', ['約束[やくそく]を', 'かさを']),
 ('開[あ]ける', 2, 'membuka', ['窓[まど]を', 'ドアを']), ('閉[し]める', 2, 'menutup', ['ドアを', '窓[まど]を']),
 ('借[か]りる', 2, 'meminjam', ['図書館[としょかん]で 本[ほん]を', '友[とも]だちに 傘[かさ]を']), ('降[お]りる', 2, 'turun', ['次[つぎ]の 駅[えき]で', 'バスを']),
 ('考[かんが]える', 2, 'berpikir', ['よく', 'この 問題[もんだい]を']), ('答[こた]える', 2, 'menjawab', ['先生[せんせい]の 質問[しつもん]に', 'メールで']),
 ('調[しら]べる', 2, 'memeriksa', ['辞書[じしょ]で', 'インターネットで']), ('止[と]める', 2, 'menghentikan', ['車[くるま]を', 'ここに 自転車[じてんしゃ]を']),
 ('勉強[べんきょう]する', 3, 'belajar', ['図書館[としょかん]で', '日本語[にほんご]を']), ('散歩[さんぽ]する', 3, 'berjalan-jalan', ['公園[こうえん]を', '川[かわ]の 近[ちか]くで']),
 ('掃除[そうじ]する', 3, 'membersihkan', ['部屋[へや]を', '日曜日[にちようび]に']), ('洗濯[せんたく]する', 3, 'mencuci', ['シャツを', '週末[しゅうまつ]に']),
 ('料理[りょうり]する', 3, 'memasak', ['自分[じぶん]で', '友[とも]だちと いっしょに']), ('運動[うんどう]する', 3, 'berolahraga', ['公園[こうえん]の まわりを', '公園[こうえん]で']),
 ('来[く]る', 3, 'datang', ['友[とも]だちが うちに', '日本[にほん]へ']),
]
VERBS = [V(d, g, gl, o) for d, g, gl, o in VL]
VNI = [  # (tempat, verba) untuk V-ます語幹 + に行きます
 ('デパートへ', '買[か]う'), ('図書館[としょかん]へ', '借[か]りる'), ('プールへ', '泳[およ]ぐ'), ('駅前[えきまえ]へ', '食[た]べる'), ('公園[こうえん]へ', '遊[あそ]ぶ'), ('京都[きょうと]へ', '会[あ]う'),
 ('山[やま]へ', '歩[ある]く'), ('病院[びょういん]へ', '見[み]る'), ('日本語[にほんご]学校[がっこう]へ', '習[なら]う'), ('川[かわ]の 近[ちか]くへ', '散歩[さんぽ]する'), ('スーパーへ', '買[か]う'), ('先生[せんせい]の うちへ', '聞[き]く')]
GL = {'dic': 'bentuk kamus', 'masu': 'bentuk ます', 'stem': 'bentuk stem (ます-形 tanpa ます)', 'te': 'bentuk て', 'ta': 'bentuk た', 'nai': 'bentuk ない', 'ba': 'bentuk ば', 'pot': 'bentuk potensial', 'nakute': 'bentuk なくて', 'nakereba': 'bentuk なければ', 'tara': 'bentuk たら', 'naide': 'bentuk ないで'}
def form(v, k):
    return {'dic': v.d, 'masu': v.masu(), 'stem': v.stem(), 'te': v.te(), 'ta': v.ta(), 'nai': v.nai(), 'ba': v.ba(), 'pot': v.pot(), 'nakute': v.nakute(), 'nakereba': v.nakereba(), 'tara': v.tara(), 'naide': v.nai() + 'で'}[k]

# ================= bingkai bentuk verba
# (id, ref, awalan-fn, bentuk benar, suffix, bentuk lain yang SAH (dilarang jadi pengecoh), pengecoh bentuk-lain, mis-fn, aturan Indonesia)
def A(k): return k
FR = [
 ('te_kudasai', 'ir0·2/ir1·10 V-てください', 'te', '。', ' ください', {'te', 'naide'}, ['dic', 'masu', 'ta', 'nai'], 'mis_te', 'V-てください: kata kerja dibentuk ke bentuk て.'),
 ('naide_kudasai', 'ir1·15 V-ないでください', 'naide', '', ' ください。', {'naide', 'te'}, ['te', 'masu', 'nakute', 'nai'], 'mis_nai+', 'V-ないでください = "tolong jangan ..." (bentuk ない + で).'),
 ('nakereba', 'ir1·14 V-なければなりません', 'nakereba', '', ' なりません。', {'nakereba'}, ['nakute', 'nai', 'ba', 'masu'], 'mis_nakereba', 'V-なければなりません = "harus ..." (ない → なければ).'),
 ('ta_koto', 'ir1·8 V-たことがあります', 'ta', '', ' ことが あります。', {'ta'}, ['dic', 'te', 'masu', 'nai'], 'mis_ta', 'V-た + ことが あります = pernah ... (pengalaman).'),
 ('ta_hou', 'ir2·5 V-たほうがいいです', 'ta', '', ' ほうが いいです。', {'ta', 'nai', 'dic'}, ['te', 'masu', 'stem', 'tara'], 'mis_ta', 'V-た ほうが いいです = lebih baik ... (saran).'),
 ('nagara', 'ir2·9 V-ながら', 'stem', '', ' ながら、ほかの ことも します。', {'stem'}, ['dic', 'te', 'ta', 'nai'], None, 'V-ながら: stem ます (tanpa ます) + ながら = sambil ...'),
 ('tai', 'ir0·18 V-たいです', 'stem', '', 'たいです。', {'stem'}, ['dic', 'te', 'ta', 'nai'], None, 'V-たいです: stem ます + たい = ingin ...'),
 ('tsumori', 'ir2·6 V-るつもりです', 'dic', '', ' つもりです。', {'dic', 'nai'}, ['stem', 'te', 'masu', 'nakute'], None, 'V-る つもりです = berencana ... (bentuk kamus).'),
 ('dekiru', 'ir1·5 V-ることができます', 'dic', '', ' ことが できます。', {'dic'}, ['ta', 'te', 'stem', 'masu'], None, 'V-る ことが できます = bisa ... (bentuk kamus).'),
 ('mae_ni', 'ir1·15 V-る前に', 'dic', '', ' まえに、手[て]を 洗[あら]います。', {'dic'}, ['ta', 'te', 'stem', 'nai'], None, 'V-る まえに = sebelum ... (kata kerja bentuk kamus, bukan bentuk lampau).'),
 ('ato_de', 'ir1·15 V-たあと', 'ta', '', ' あとで、お茶[ちゃ]を 飲[の]みます。', {'ta'}, ['dic', 'te', 'stem', 'nai'], 'mis_ta', 'V-た あとで = setelah ... (bentuk た).'),
 ('temo_ii', 'ir1·14 V-てもいいですか', 'te', '', ' も いいですか。', {'te'}, ['dic', 'stem', 'ta', 'nai'], 'mis_te', 'V-ても いいですか = boleh ... ?'),
 ('tewa_ike', 'ir2·10 V-てはいけません', 'te', '', ' は いけません。', {'te'}, ['dic', 'stem', 'ta', 'nai'], 'mis_te', 'V-ては いけません = tidak boleh ...'),
 ('baii', 'ir2·10 V-ばいいですか', 'ba', '', ' いいですか。', {'ba', 'tara'}, ['dic', 'ta', 'nai', 'masu'], 'mis_ba', 'V-ば いいですか = bagaimana/apa yang harus saya lakukan?  (bentuk ば).'),
 ('tashimau', 'ir2·11 V-てしまいました', 'te', '', ' しまいました。', {'te'}, ['dic', 'stem', 'ta', 'nai'], 'mis_te', 'V-て しまいました = (tak sengaja) sudah ... / menyesal.'),
 ('teiru', 'ir1·1 V-ています', 'te', '', ' います。', {'te'}, ['dic', 'stem', 'ta', 'nai'], 'mis_te', 'V-ています = sedang ... / keadaan.'),
 ('tabakari', 'ir2·1 V-たばかりです', 'ta', '', ' ばかりです。', {'ta'}, ['stem', 'masu', 'nakute', 'nai'], 'mis_ta', 'V-た ばかりです = baru saja ...'),
 ('sugiru', 'ir1·16 V-すぎます', 'stem', '', ' すぎます。', {'stem'}, ['dic', 'te', 'ta', 'nai'], None, 'V-すぎます: stem ます + すぎる = terlalu / berlebihan.'),
 ('yasui', 'ir2·12 V-やすいです', 'stem', '', ' やすいです。', {'stem'}, ['dic', 'te', 'ta', 'nai'], None, 'V-やすい: stem ます + やすい = mudah ...'),
 ('nikui', 'ir2·12 V-にくいです', 'stem', '', ' にくいです。', {'stem'}, ['dic', 'te', 'ta', 'nai'], None, 'V-にくい: stem ます + にくい = sulit ...'),
 ('naiyouni', 'ir1·16 V-ないようにしています', 'nai', '', ' ように して います。', {'nai'}, ['te', 'stem', 'masu', 'nakute'], 'mis_nai', 'V-ない ように して います = berusaha agar tidak ...'),
 ('tara', 'ir2·7 V-たら', 'tara', '', '、教[おし]えて ください。', {'tara'}, ['dic', 'te', 'ta', 'stem'], 'mis_tara', 'V-たら = jika/kalau ... (bentuk た + ら).'),
 ('mashou', 'ir0·12 V-ましょう', 'stem', '', 'ましょう。', {'stem'}, ['dic', 'te', 'ta', 'nai'], None, 'V-ましょう: stem ます + ましょう = mari ...'),
 ('temimasu', 'ir1·12 V-てみます', 'te', '', ' みます。', {'te'}, ['dic', 'stem', 'ta', 'nai'], 'mis_te', 'V-て みます = mencoba ...'),
]
FRM = {f[0]: f for f in FR}
def arti_form(v, k): return f"{GL[k]} dari {v.d.replace('[', '(').replace(']', ')')} ({v.gl})"

# ============================================================ item helper
def mk(R, q, ok, ng, ref, n, tag):
    """ok=(teks, arti, alasan), ng=[(teks, arti, alasan)...3]"""
    opts = [ok] + ng[:3]; assert len({o[0] for o in opts}) == 4, (q, [o[0] for o in opts])
    idx = list(range(4)); R.shuffle(idx); O = [opts[i] for i in idx]; a = idx.index(0)
    return {'sec': 'bunpou', 'q': q, 'o': [x[0] for x in O], 'a': a, 'n': n, 'ref': ref, 'tag': tag,
            'penjelasan': {'benar': n, 'opsi': [{'teks': x[0], 'arti': x[1], 'kenapa': ('Benar. ' if i == a else 'Salah: ') + x[2]} for i, x in enumerate(O)]}, 'lv': 'A2'}
_TK = re.compile(r'[一-鿿々]+\[[^\]]*\]')
def F(s):
    out, i = [], 0
    for m in _TK.finditer(s):
        out.append(fu(s[i:m.start()])); out.append(m.group()); i = m.end()
    out.append(fu(s[i:])); return ''.join(out)

SEM_NAGARA = {'分かる', '忘れる', '借りる', '貸す', '会う', '降りる', '入る', '起きる', '寝る', '消す', '脱ぐ', '取る', '止める', '開ける', '閉める', '来る', '帰る', '乗る', '覚える', '答える', '行く', '呼ぶ', '教える', '手伝う', '習う', '着る'}
SEM_YASUI = {'会う', '借りる', '貸す', '降りる', '入る', '起きる', '消す', '脱ぐ', '取る', '止める', '来る', '帰る', '乗る', '呼ぶ', '忘れる', '休む', '待つ', '行く', '手伝う', '調べる', '答える', '洗濯する', '掃除する', '散歩する', '運動する', '勉強する', '料理する'}
SEM_BAKARI = {'分かる'}
def verb_frame(R, fid=None):
    fid = fid or R.choice([f[0] for f in FR]); f = FRM[fid]
    _, ref, kok, pre_suf, suf, valid, others, misf, rule = f
    if fid == 'ni_iku': return None
    for _ in range(40):
        v = R.choice(VERBS)
        base = re.sub(r'\[[^\]]*\]', '', v.d)
        if fid == 'nagara' and base in SEM_NAGARA: continue          # kegiatan sesaat tak cocok dengan "sambil"
        if fid in ('yasui', 'nikui') and base in SEM_YASUI: continue   # "mudah/sulit dilakukan" hanya untuk kegiatan berlanjut
        if fid in ('tabakari', 'sugiru', 'tai') and base in SEM_BAKARI: continue
        if fid in ('temimasu', 'ba_pot') and v.d == '来[く]る' and False: continue
        if fid == 'ba_pot' and v.d.endswith('する') and False: continue
        break
    obj = R.choice(v.objs)
    ok = form(v, kok)
    if fid == 'ba_pot': q_pre = F(obj.split(' ')[0] if False else '') ; 
    q = F(obj) + ' （　）' + F(suf) if fid != 'ba_pot' else F(obj) + '（　）' + F(suf)
    if fid in ('tai', 'mashou', 'sugiru'): q = F(obj) + ' （　）' + F(suf)
    if fid == 'baii': q = F(obj) + ' どう （　）' + F(suf)
    wrongs = []
    # mis-konjugasi
    mis = []
    if misf:
        key = misf.rstrip('+'); mis = getattr(v, key)() if hasattr(v, key) else []
        if misf == 'mis_nai+': mis = v.mis_nai()
        if fid == 'naide_kudasai': mis = [m + 'で' for m in v.mis_nai()]
        if fid == 'naiyouni': mis = v.mis_nai()
        if fid in ('ta_koto', 'ta_hou', 'ato_de', 'tabakari'): mis = v.mis_te('た')
        if fid == 'tara': mis = v.mis_tara()
        if fid in ('temo_ii', 'tewa_ike', 'tashimau', 'teiru', 'temimasu', 'te_kudasai'): mis = v.mis_te()
        if fid == 'baii': mis = v.mis_ba()
        if fid == 'ba_pot': mis = v.mis_pot()
        if fid == 'nakereba': mis = v.mis_nakereba()
    mis = [m for m in mis if m != ok]
    oth = [(form(v, k), k) for k in others if form(v, k) != ok and k not in valid]
    if fid == 'naide_kudasai': oth = [(form(v, 'nakute'), 'nakute'), (form(v, 'nai'), 'nai'), (form(v, 'masu'), 'masu'), (form(v, 'ta'), 'ta')]
    if fid == 'tara': oth = []; mis = mis + [form(v, k) + 'たら' for k in ['dic', 'masu', 'nai']]
    if fid == 'te_kudasai': oth = [(form(v, k), k) for k in ['dic', 'masu', 'ta', 'nai']]
    R.shuffle(mis); R.shuffle(oth)
    take = []
    if mis: take.append((mis[0], 'mis'))
    for o in oth:
        if len(take) >= 3: break
        take.append((o[0], o[1]))
    for m in mis[1:]:
        if len(take) >= 3: break
        if m not in [t[0] for t in take]: take.append((m, 'mis'))
    if len(take) < 3: return None
    if len({t[0] for t in take} | {ok}) < 4: return None
    ng = []
    for t, kind in take:
        if kind == 'mis':
            ng.append((t, 'bentuk yang salah (bukan konjugasi benar dari ' + v.d.replace('[', '(').replace(']', ')') + ')', 'Salah konjugasi: tidak ada bentuk seperti ini. Waspadai aturan kelompok kata kerja (G1: う/つ/る → って, む/ぶ/ぬ → んで, く → いて, ぐ → いで, す → して).'))
        else:
            ng.append((t, arti_form(v, kind), f"Ini {GL[kind]}. Pola ini membutuhkan {GL[kok]}, jadi tidak cocok."))
    okt = (ok, arti_form(v, kok), f"{rule} Bentuk yang benar = {ok}.")
    return mk(R, q, okt, ng, 'Bunpou ' + ref, f"{ok} → {rule}", 'f:' + fid)

def ni_iku(R):
    pl, vd = R.choice(VNI); v = [x for x in VERBS if x.d == vd][0]
    ok = v.stem(); q = F(pl) + ' （　）に 行[い]きます。'
    cand = [(v.d, 'bentuk kamus', 'Sebelum に (tujuan), kata kerja memakai stem ます, bukan bentuk kamus.'), (v.te(), 'bentuk て', 'て tidak dipakai di depan に 行きます.'), (v.ta(), 'bentuk た', 'Bentuk lampau tidak dipakai di sini.'), (v.nai(), 'bentuk ない', 'Bentuk negatif tidak dipakai di sini.')]
    R.shuffle(cand)
    return mk(R, q, (ok, 'stem ます dari ' + v.gl, 'V-に 行きます: stem ます + に + 行く/来る = pergi untuk ... Bentuk benar = ' + ok), cand[:3], 'Bunpou ir0·12 V-に行きます', f'V-に行きます = pergi untuk {v.gl}.', 'f:ni_iku')

# ============================================================ partikel
PART = {'に': 'に (waktu / tujuan / keberadaan)', 'で': 'で (tempat aksi / alat)', 'を': 'を (objek)', 'が': 'が (subjek / suka, bisa, ada)', 'へ': 'へ (arah)', 'と': 'と (bersama / dan)', 'も': 'も (juga)', 'から': 'から (dari)', 'まで': 'まで (sampai)', 'は': 'は (topik)', 'の': 'の (milik)'}
PT = []   # (tag, template, benar, set partikel yang BOLEH dipilih sebagai pengecoh, ref, alasan benar, {pengecoh: alasan})
def add(tag, tmpl, ok, wrong, ref, why, whymap):
    for t in tmpl: PT.append((tag, t, ok, wrong, ref, why, whymap))
WM_ACT = {'に': 'に menunjukkan tempat keberadaan/tujuan, bukan tempat melakukan aksi.', 'を': 'を menandai objek langsung; tempat aksi memakai で.', 'が': 'が menandai subjek, bukan tempat aksi.', 'へ': 'へ menunjukkan arah tujuan, bukan tempat aksi.', 'と': 'と = bersama/dan, tidak menandai tempat.', 'から': 'から = dari/sejak, bukan tempat aksi.'}
add('p_act', [f'{p}（　）{a}' for p, a in [('図書館[としょかん]', '勉強[べんきょう]します。'), ('公園[こうえん]', 'サッカーを します。'), ('食堂[しょくどう]', '昼[ひる]ごはんを 食[た]べます。'), ('駅[えき]の 前[まえ]', '友[とも]だちを 待[ま]ちます。'), ('プール', '泳[およ]ぎます。'), ('会社[かいしゃ]', '働[はたら]きます。'), ('教室[きょうしつ]', '日本語[にほんご]を 習[なら]います。'), ('スーパー', 'パンを 買[か]います。'), ('台所[だいどころ]', '料理[りょうり]を します。')]],
    'で', ['に', 'を', 'が', 'と'], 'ir0·8 【tempat】でV-ます', 'で = tempat berlangsungnya aksi (勉強する, 働く, 買う ...).', WM_ACT)
WM_EX = {'で': 'で menandai tempat berlangsungnya aksi; untuk keberadaan (ある/いる) memakai に.', 'を': 'を menandai objek, bukan tempat keberadaan.', 'と': 'と = bersama/dan, bukan tempat keberadaan.', 'から': 'から = dari/sejak, bukan tempat keberadaan.', 'へ': 'へ berarti arah, tapi untuk ada/tidak ada dipakai に.'}
add('p_exist', [f'{p}（　）{a}' for p, a in [('つくえの 上[うえ]', '本[ほん]が あります。'), ('いすの 下[した]', 'ねこが います。'), ('かばんの 中[なか]', 'さいふが あります。'), ('あそこ', '学生[がくせい]が います。'), ('駅[えき]の 近[ちか]く', 'コンビニが あります。'), ('庭[にわ]', '犬[いぬ]が います。'), ('冷蔵庫[れいぞうこ]の 中[なか]', '牛乳[ぎゅうにゅう]が あります。')]],
    'に', ['で', 'を', 'と', 'から'], 'ir0·7 【tempat】にNがあります', 'に = tempat keberadaan benda/orang dengan あります/います.', WM_EX)
WM_EV = {'に': 'に dipakai untuk keberadaan benda/orang. Untuk acara (konser, pesta, rapat) tempatnya ditandai で.', 'を': 'を menandai objek, bukan tempat.', 'と': 'と tidak menandai tempat acara.', 'へ': 'へ = arah, bukan tempat acara.'}
add('p_event', [f'{p}（　）{a}' for p, a in [('公民館[こうみんかん]', 'お祭[まつ]りが あります。'), ('市民[しみん]ホール', 'コンサートが あります。'), ('会議室[かいぎしつ]', '会議[かいぎ]が あります。'), ('学校[がっこう]', 'テストが あります。'), ('ホテル', 'パーティーが あります。'), ('体育館[たいいくかん]', '試合[しあい]が あります。')]],
    'で', ['に', 'を', 'と', 'へ'], 'ir0·12 【waktu】に／【tempat】で【acara】があります', 'Acara (お祭り, コンサート, 会議 ...) + あります → tempatnya memakai で.', WM_EV)
WM_GO = {'で': 'で = tempat aksi/alat, bukan tujuan perjalanan.', 'を': 'を menandai objek (kecuali rute yang dilewati), bukan tujuan.', 'が': 'が menandai subjek, bukan tujuan.', 'と': 'と = bersama, bukan tujuan.', 'から': 'から = titik awal, bukan tujuan.'}
add('p_go', [f'{p}（　）{a}' for p, a in [('あした 大阪[おおさか]', '行[い]きます。'), ('毎日[まいにち] 学校[がっこう]', '来[き]ます。'), ('六時[ろくじ]に うち', '帰[かえ]ります。'), ('日曜日[にちようび] 病院[びょういん]', '行[い]きます。'), ('来月[らいげつ] 日本[にほん]', '来[き]ます。')]],
    'に', ['で', 'を', 'が', 'と'], 'ir0·12 Nに行きます', 'に = tujuan dari 行く/来る/帰る.', WM_GO)
WM_BY = {'に': 'に tidak dipakai untuk alat/cara; cara transportasi memakai で.', 'を': 'を menandai objek.', 'と': 'と = bersama orang, bukan alat.', 'が': 'が menandai subjek.', 'から': 'から = titik awal.'}
add('p_by', [f'{p}（　）{a}' for p, a in [('バス', '会社[かいしゃ]へ 行[い]きます。'), ('電車[でんしゃ]', '京都[きょうと]へ 行[い]きます。'), ('自転車[じてんしゃ]', '学校[がっこう]へ 来[き]ます。'), ('はし', 'ごはんを 食[た]べます。'), ('日本語[にほんご]', '話[はな]します。'), ('飛行機[ひこうき]', '東京[とうきょう]へ 行[い]きます。')]],
    'で', ['に', 'を', 'と', 'が'], 'ir0·13 【kendaraan】で来ます', 'で = alat/cara (バスで, はしで, 日本語で).', WM_BY)
WM_WITH = {'に': 'に menandai tujuan/penerima, bukan teman bersama.', 'を': 'を menandai objek.', 'で': 'で = tempat aksi/alat, bukan teman.', 'が': 'が menandai subjek.'}
add('p_with', [f'{p}（　）{a}' for p, a in [('友[とも]だち', '映画[えいが]を 見[み]ます。'), ('家族[かぞく]', '旅行[りょこう]に 行[い]きます。'), ('先生[せんせい]', '話[はな]します。'), ('妹[いもうと]', '買[か]い物[もの]を します。'), ('会社[かいしゃ]の 人[ひと]', '昼[ひる]ごはんを 食[た]べます。')]],
    'と', ['に', 'を', 'で', 'が'], 'ir0·11 【orang】と／【tempat】でV-ます', 'と = bersama (orang) melakukan aksi.', WM_WITH)
WM_OBJ = {'に': 'に bukan penanda objek langsung.', 'で': 'で = tempat/alat.', 'が': 'が dipakai untuk subjek atau (suka, bisa, ada).', 'と': 'と = bersama/dan.'}
add('p_obj', [f'{p}（　）{a}' for p, a in [('パン', '食[た]べます。'), ('水[みず]', '飲[の]みます。'), ('新聞[しんぶん]', '読[よ]みます。'), ('音楽[おんがく]', '聞[き]きます。'), ('手紙[てがみ]', '書[か]きます。'), ('テレビ', '見[み]ます。'), ('写真[しゃしん]', '撮[と]ります。')]],
    'を', ['に', 'で', 'が', 'と'], 'ir0·5 NをV-ます', 'を = objek langsung kata kerja transitif.', WM_OBJ)
WM_LIKE = {'を': 'を menandai objek langsung; dengan 好き/上手/ほしい/できる yang ditandai adalah が.', 'に': 'に tidak cocok dengan 好きです.', 'で': 'で = tempat/alat.', 'と': 'と = bersama/dan.'}
add('p_like', [f'わたしは {p}（　）{a}' for p, a in [('すし', '好[す]きです。'), ('日本語[にほんご]', '上手[じょうず]です。'), ('犬[いぬ]', '好[す]きです。'), ('車[くるま]', 'ほしいです。'), ('サッカー', 'できます。'), ('ピアノ', 'できます。')]],
    'が', ['を', 'に', 'で', 'と'], 'ir0·5 Nが好きです', 'が = objek perasaan/kemampuan (好き, 上手, ほしい, できる).', WM_LIKE)
WM_TIME = {'で': 'で = tempat/alat; waktu pasti ditandai に.', 'を': 'を menandai objek.', 'が': 'が menandai subjek.', 'と': 'と = bersama/dan.'}
add('p_time', [f'{p}（　）{a}' for p, a in [('七時[しちじ]', '起[お]きます。'), ('十一時[じゅういちじ]', '寝[ね]ます。'), ('日曜日[にちようび]', '友[とも]だちに 会[あ]います。'), ('三月[さんがつ]', '日本[にほん]へ 行[い]きます。'), ('朝[あさ] 八時[はちじ]', '会社[かいしゃ]へ 行[い]きます。')]],
    'に', ['で', 'を', 'が', 'と'], 'ir0·9 【waktu】にV-ます', 'に = waktu pasti (jam, hari, bulan).', WM_TIME)
WM_FT = {'に': 'に bukan penanda titik awal waktu.', 'で': 'で = tempat/alat.', 'を': 'を menandai objek.', 'と': 'と = bersama/dan.'}
add('p_from', [f'{a}（　）{b}まで 仕事[しごと]です。' for a, b in [('九時[くじ]', '五時[ごじ]'), ('八時[はちじ]', '六時[ろくじ]'), ('十時[じゅうじ]', '三時[さんじ]'), ('月曜日[げつようび]', '金曜日[きんようび]')]],
    'から', ['に', 'で', 'を', 'と'], 'ir0·9 【waktu】から【waktu】まで', 'から = titik awal; まで = titik akhir.', WM_FT)
WM_ANY = {'か': 'か = "entah di mana" dipakai pada kalimat positif/ajakan.', 'でも': 'でも = di mana pun, tidak cocok dengan kalimat negatif ini.', 'ばかり': 'ばかり = hanya, tidak membentuk "tidak ke mana pun".', 'も': 'も = juga.'}
add('p_any', [f'きのうは どこ（　）行[い]きませんでした。', f'けさは なに（　）食[た]べませんでした。', f'日曜日[にちようび]は だれ（　）会[あ]いませんでした。'],
    'にも', ['か', 'でも', 'ばかり'], 'ir0·17 何[なに]も／どこにも V-ませんでした', 'Kata tanya + も + kata kerja negatif = tidak ... sama sekali.', WM_ANY)
def part_item(R):
    tag, tm, ok, wr, ref, why, wm = R.choice(PT)
    if tag == 'p_any':
        if 'なに' in tm: ok2 = 'も'; wr2 = ['か', 'でも', 'ばかり']
        elif 'だれ' in tm: ok2 = 'に も'.replace(' ', ''); wr2 = ['か', 'でも', 'ばかり']
        else: ok2 = ok; wr2 = wr
        ok, wr = ok2, wr2
    ng = [(w, PART.get(w, w), wm.get(w, 'tidak sesuai dengan kalimat ini.')) for w in wr[:3]]
    if len(ng) < 3: return None
    q = tm
    return mk(R, q, (ok, PART.get(ok, ok), why), ng, 'Bunpou ' + ref, why, 'p:' + tag)

# ============================================================ kata sifat
ADJ_I = [('高[たか]い', 'mahal/tinggi'), ('安[やす]い', 'murah'), ('大[おお]きい', 'besar'), ('小[ちい]さい', 'kecil'), ('新[あたら]しい', 'baru'), ('古[ふる]い', 'lama'), ('暑[あつ]い', 'panas'), ('寒[さむ]い', 'dingin'),
         ('忙[いそが]しい', 'sibuk'), ('おいしい', 'enak'), ('おもしろい', 'menarik'), ('難[むずか]しい', 'sulit'), ('やさしい', 'mudah'), ('広[ひろ]い', 'luas'), ('狭[せま]い', 'sempit'), ('近[ちか]い', 'dekat'), ('遠[とお]い', 'jauh'), ('辛[から]い', 'pedas'), ('甘[あま]い', 'manis'), ('重[おも]い', 'berat')]
ADJ_NA = [('静[しず]か', 'sepi'), ('きれい', 'indah/bersih'), ('元気[げんき]', 'sehat'), ('有名[ゆうめい]', 'terkenal'), ('便利[べんり]', 'praktis'), ('親切[しんせつ]', 'ramah'), ('上手[じょうず]', 'mahir'), ('暇[ひま]', 'senggang'), ('大変[たいへん]', 'repot'), ('にぎやか', 'ramai'), ('簡単[かんたん]', 'mudah'), ('不便[ふべん]', 'tak praktis')]
def iconj(a, k):
    d = a[:-1]; yoi = (a == 'いい')
    return {'neg': d + 'くない', 'past': d + 'かった', 'pastneg': d + 'くなかった', 'ku': d + 'く', 'kute': d + 'くて', 'sou': d + 'そう', 'sugi': d + 'すぎ'}[k]
SUBJI = {'高[たか]い': ['この 時計[とけい]', 'この 本[ほん]', 'あの 店[みせ]の 料理[りょうり]'], '安[やす]い': ['この 時計[とけい]', 'この 本[ほん]', 'あの 店[みせ]の 料理[りょうり]'], '大[おお]きい': ['この かばん', 'あの 家[いえ]', 'この 部屋[へや]'], '小[ちい]さい': ['この かばん', 'あの 家[いえ]', 'この 部屋[へや]'],
 '新[あたら]しい': ['この 車[くるま]', 'この 本[ほん]', 'あの ビル'], '古[ふる]い': ['この 時計[とけい]', 'あの 建物[たてもの]', 'この 本[ほん]'], '暑[あつ]い': ['ことしの 夏[なつ]', 'この 部屋[へや]', '東京[とうきょう]の 夏[なつ]'], '寒[さむ]い': ['ことしの 冬[ふゆ]', 'この 部屋[へや]', '北海道[ほっかいどう]の 冬[ふゆ]'],
 '忙[いそが]しい': ['今週[こんしゅう]の 仕事[しごと]', 'この 会社[かいしゃ]', 'わたしの 毎日[まいにち]'], 'おいしい': ['この ケーキ', 'あの 店[みせ]の ラーメン', 'この パン'], 'おもしろい': ['この 映画[えいが]', 'この 本[ほん]', 'あの 先生[せんせい]の 授業[じゅぎょう]'],
 '難[むずか]しい': ['この 問題[もんだい]', '日本語[にほんご]の 試験[しけん]', 'この 漢字[かんじ]'], 'やさしい': ['この 問題[もんだい]', '日本語[にほんご]の 試験[しけん]', 'この 漢字[かんじ]'], '広[ひろ]い': ['この 部屋[へや]', 'あの 公園[こうえん]', 'この 家[いえ]'], '狭[せま]い': ['この 部屋[へや]', 'あの 公園[こうえん]', 'この 家[いえ]'],
 '近[ちか]い': ['駅[えき]から この 家[いえ]', 'この 店[みせ]'], '遠[とお]い': ['駅[えき]から この 家[いえ]', 'この 店[みせ]'], '辛[から]い': ['この カレー', 'この ラーメン'], '甘[あま]い': ['この ケーキ', 'この ジュース'], '重[おも]い': ['この かばん', 'この 荷物[にもつ]']}
SUBJN = {'静[しず]か': ['この 町[まち]', 'あの 図書館[としょかん]', '夜[よる]の 公園[こうえん]'], 'きれい': ['この 部屋[へや]', 'あの 海[うみ]', 'この 町[まち]'], '元気[げんき]': ['おじいさん', '先生[せんせい]', 'あの 犬[いぬ]'], '有名[ゆうめい]': ['この 店[みせ]', 'あの 先生[せんせい]', 'この 町[まち]'],
 '便利[べんり]': ['この 町[まち]', 'この 電車[でんしゃ]', 'この アプリ'], '親切[しんせつ]': ['あの 店員[てんいん]', 'あの 先生[せんせい]', 'この 町[まち]の 人[ひと]'], '上手[じょうず]': ['あの 人[ひと]', '田中[たなか]さん', 'あの 先生[せんせい]'], '暇[ひま]': ['わたし', '今日[きょう]の 午後[ごご]', '先週[せんしゅう]のわたし'],
 '大変[たいへん]': ['この 仕事[しごと]', '今日[きょう]の 仕事[しごと]', '毎日[まいにち]の 生活[せいかつ]'], 'にぎやか': ['この 町[まち]', 'あの 店[みせ]', '夜[よる]の 駅前[えきまえ]'], '簡単[かんたん]': ['この 問題[もんだい]', 'この 料理[りょうり]', 'この 仕事[しごと]'], '不便[ふべん]': ['この 町[まち]', 'この 駅[えき]', 'この 家[いえ]']}
NARU = {'暑[あつ]い': '六月[ろくがつ]に なると、だんだん', '寒[さむ]い': '十二月[じゅうにがつ]に なると、だんだん', '忙[いそが]しい': '十二月[じゅうにがつ]は 仕事[しごと]が だんだん', '難[むずか]しい': '日本語[にほんご]の 勉強[べんきょう]は だんだん', '大[おお]きい': '子[こ]どもは 毎年[まいとし] だんだん', '高[たか]い': '野菜[やさい]の ねだんが だんだん',
        '静[しず]か': '夜[よる]に なると、町[まち]は だんだん', '上手[じょうず]': '日本語[にほんご]が だんだん', '便利[べんり]': '町[まち]が だんだん', 'きれい': '部屋[へや]が だんだん', '元気[げんき]': '薬[くすり]を 飲[の]んで、だんだん', '有名[ゆうめい]': 'この 店[みせ]は だんだん'}
SOU_I = ['おいしい', '高[たか]い', '重[おも]い', '難[むずか]しい', 'やさしい', '安[やす]い', '辛[から]い', '甘[あま]い', '古[ふる]い', '新[あたら]しい']
SOU_NA = ['元気[げんき]', '親切[しんせつ]', '上手[じょうず]', '暇[ひま]', '大変[たいへん]', '簡単[かんたん]', '静[しず]か']
SUGI = ['高[たか]い', '大[おお]きい', '辛[から]い', '甘[あま]い', '重[おも]い', '広[ひろ]い', '狭[せま]い', '忙[いそが]しい', '小[ちい]さい']
def adj_item(R):
    typ = R.choice(['neg_i', 'neg_na', 'past_i', 'past_na', 'pastneg_i', 'naru_i', 'naru_na', 'mod_na', 'sou_i', 'sou_na', 'sugi_i', 'kute_i', 'neg_na2'])
    ref = 'Bunpou ir0·7/11 · ir1·3'
    def pick(typ):
        if typ.endswith('_i') or typ == 'kute_i': return R.choice([a for a in SUBJI])
        return R.choice([a for a in SUBJN])
    if typ == 'naru_i': a = R.choice([k for k in NARU if k in SUBJI]); gl = 'adj-i'
    elif typ == 'naru_na': a = R.choice([k for k in NARU if k in SUBJN]); gl = 'adj-na'
    elif typ == 'sou_i': a = R.choice(SOU_I)
    elif typ == 'sou_na': a = R.choice(SOU_NA)
    elif typ == 'sugi_i': a = R.choice(SUGI)
    elif typ == 'mod_na': a = R.choice([k for k in SUBJN if k not in ('元気[げんき]', '上手[じょうず]', '暇[ひま]')])
    elif typ == 'neg_na2': a = pick('x'); typ = 'neg_na'
    else: a = pick(typ)
    S = R.choice(SUBJI.get(a) or SUBJN.get(a) or ['これ']); d = a[:-1]
    G = {'高[たか]い': 'mahal', '安[やす]い': 'murah', '大[おお]きい': 'besar', '小[ちい]さい': 'kecil', '新[あたら]しい': 'baru', '古[ふる]い': 'lama', '暑[あつ]い': 'panas', '寒[さむ]い': 'dingin', '忙[いそが]しい': 'sibuk', 'おいしい': 'enak', 'おもしろい': 'menarik', '難[むずか]しい': 'sulit', 'やさしい': 'mudah', '広[ひろ]い': 'luas', '狭[せま]い': 'sempit', '近[ちか]い': 'dekat', '遠[とお]い': 'jauh', '辛[から]い': 'pedas', '甘[あま]い': 'manis', '重[おも]い': 'berat'}
    gl = G.get(a, 'kata sifat')
    if typ == 'neg_i': ok, okw = d + 'くないです', 'い-adj negatif: buang い + くないです.'; ng = [(d + 'いじゃないです', 'い-adj tidak memakai じゃない'), (a + 'くないです', 'い tidak dibuang'), (d + 'くありませんです', 'です ganda')]; q = f'{S}は あまり（　）。'
    elif typ == 'neg_na': ok, okw = a + 'じゃないです', 'な-adj negatif: + じゃないです / ではありません.'; ng = [(a + 'くないです', 'な-adj tidak memakai くない'), (a + 'じゃありませんです', 'です ganda'), (a + 'ないです', 'bentuk ini tidak ada')]; q = f'{S}は あまり（　）。'
    elif typ == 'past_i': ok, okw = d + 'かったです', 'い-adj lampau: buang い + かったです.'; ng = [(a + 'でした', 'い-adj tidak + でした'), (d + 'くでした', 'く + でした tidak ada'), (d + 'かったでした', 'かった + でした ganda')]; q = f'きのう、{S}は とても（　）。'
    elif typ == 'past_na': ok, okw = a + 'でした', 'な-adj lampau: + でした.'; ng = [(a + 'かったです', 'な-adj tidak memakai かった'), (a + 'いでした', 'い tambahan'), (a + 'くでした', 'く tambahan')]; q = f'きのう、{S}は とても（　）。'
    elif typ == 'pastneg_i': ok, okw = d + 'くなかったです', 'い-adj lampau negatif: く なかったです.'; ng = [(d + 'くないでした', 'くない + でした'), (d + 'じゃなかったです', 'い-adj tidak memakai じゃない'), (a + 'くなかったです', 'い tidak dibuang')]; q = f'きのう、{S}は あまり（　）。'
    elif typ == 'naru_i': ok, okw = d + 'くなります', 'い-adj + なる: buang い + くなる.'; ng = [(d + 'になります', 'い-adj tidak memakai に'), (a + 'なります', 'い tidak dibuang'), (d + 'いになります', 'い + に')]; q = NARU[a] + '（　）。'
    elif typ == 'naru_na': ok, okw = a + 'になります', 'な-adj + なる: + になる.'; ng = [(a + 'くなります', 'な-adj tidak memakai く'), (a + 'なります', 'に hilang'), (a + 'いなります', 'い tambahan')]; q = NARU[a] + '（　）。'
    elif typ == 'mod_na': ok, okw = a + 'な', 'な-adj + な + nomina.'; ng = [(a + 'の', 'の untuk nomina'), (a + 'い', 'い untuk i-adj'), (a + 'だ', 'だ tidak dipakai di depan nomina')]; q = f'ここは（　）{R.choice(["町[まち]", "公園[こうえん]", "店[みせ]"])}です。'
    elif typ == 'sou_i':
        stem = 'おいし' if a == 'おいしい' else d
        ok, okw = stem + 'そう', 'Tampak ...: buang い + そう.'; ng = [(a + 'そう', 'い tidak dibuang'), (stem + 'くそう', 'く tambahan'), (stem + 'そうい', 'susunan salah')]; S = R.choice(SUBJI[a]); q = f'{S}は（　）です。'
    elif typ == 'sou_na': ok, okw = a + 'そう', 'な-adj + そう (tampak).'; ng = [(a + 'なそう', 'な + そう'), (a + 'だそう', 'だそう = hearsay (kabar), bukan penampilan'), (a + 'くそう', 'く tidak dipakai')]; S = R.choice(SUBJN[a]); q = f'{S}は（　）です。'
    elif typ == 'sugi_i': ok, okw = d + 'すぎます', 'terlalu ...: buang い + すぎます.'; ng = [(a + 'すぎます', 'い tidak dibuang'), (d + 'くすぎます', 'く tambahan'), (d + 'すぎです', 'です tidak dipakai')]; S = R.choice(SUBJI[a]); q = f'{S}は（　）。'
    else: ok, okw = d + 'くて', 'い-adj + くて = (A) dan (B).'; ng = [(a + 'で', 'い-adj + で'), (d + 'いで', 'い + で'), (d + 'くで', 'く + で')]; q = f'{S}は（　）、とても いいです。'
    return mk(R, F(q), (F(ok), gl + ' – bentuk benar', okw), [(F(t), gl, 'Salah: ' + w + '.') for t, w in ng], ref, okw, 'a:' + typ)

# ---- tambahan: kontras い-adj の いい (よくない dst)
def ii_item(R):
    typ = R.choice(['neg', 'past', 'naru', 'sou'])
    if typ == 'neg': q, ok, ng = 'きょうは 天気[てんき]が あまり（　）です。', 'よくない', [('いくない', 'bentuk い tidak berubah'), ('よい くない', 'salah susunan'), ('よくじゃない', 'salah')]
    elif typ == 'past': q, ok, ng = 'きのうの テストは とても（　）です。' .replace('です', 'です'), 'よかった', [('いかった', 'いい tak bisa jadi いかった'), ('よいだった', 'salah'), ('いくなかった', 'negatif & salah')]
    elif typ == 'naru': q, ok, ng = '薬[くすり]を 飲[の]んだら、からだが（　）なりました。', 'よく', [('いく', 'salah'), ('いいく', 'salah'), ('よいに', 'salah')]
    else: q, ok, ng = 'この パンは（　）そうですね。', 'おいし', [('おいしい', 'tidak dibuang い'), ('おいしく', 'salah'), ('おいしな', 'salah')]
    # 'いい' irregular: よい
    if typ == 'sou': q, ok, ng = 'あの 人[ひと]の かばんは（　）そうです。（品[しな]が いい ようすです）', 'よさ', [('いさ', 'salah'), ('いき', 'salah'), ('よく', 'salah')]
    return mk(R, F(q), (ok, 'bentuk benar', 'いい adalah kata sifat tak beraturan: よく-ない / よかった / よく-なる / よさそう.'), [(a, 'bentuk salah', 'Salah: ' + b) for a, b in ng], 'Bunpou ir1·3 · ir1·12', 'いい → よ- (tak beraturan).', 'a:ii_' + typ)

# ============================================================ とき / ので
NOUN_T = ['子[こ]ども', '学生[がくせい]', '休[やす]み', '雨[あめ]', '日曜日[にちようび]', '病気[びょうき]', 'かぜ', '留学生[りゅうがくせい]']
def toki_item(R):
    k = R.choice(['N', 'na', 'i', 'V'])
    if k == 'N':
        w = R.choice(NOUN_T); ok = 'の'; ng = [('な', 'な dipakai setelah な-adj'), ('い', 'い dipakai setelah い-adj'), ('だ', 'だ tidak muncul di depan とき')]; q = f'{w}（　）とき、いつも 家[いえ]に います。'; why = 'Nomina + の + とき.'
    elif k == 'na':
        w = R.choice(['暇[ひま]', '元気[げんき]', '静[しず]か', '便利[べんり]', '大変[たいへん]']); ok = 'な'; ng = [('の', 'の dipakai setelah nomina'), ('い', 'い dipakai setelah い-adj'), ('だ', 'だ tidak muncul di depan とき')]; q = f'{w}（　）とき、散歩[さんぽ]を します。'; why = 'な-adj + な + とき.'
    elif k == 'i':
        w = R.choice(['忙[いそが]し', 'さびし', '寒[さむ]', '眠[ねむ]', 'うれし']); ok = 'い'; ng = [('の', 'の dipakai setelah nomina'), ('な', 'な dipakai setelah な-adj'), ('だ', 'だ tidak muncul di depan とき')]; q = f'{w}（　）とき、音楽[おんがく]を 聞[き]きます。'; why = 'い-adj + とき (い tetap).'
    else:
        vv = R.choice(VERBS[:35]); ok = vv.d if False else None
        w = R.choice([('日本[にほん]へ 行[い]く', '行[い]く', ['行[い]った', '行[い]って', '行[い]き']), ('家[いえ]を 出[で]る', '出[で]る', ['出[で]た', '出[で]て', '出[で]'])]) if False else None
        ok = 'とき'; ng = None; return None
    return mk(R, F(q), (ok, PART.get(ok, ok) if False else 'penghubung sebelum とき', why), [(a, 'salah penghubung', b + ' Tidak cocok dengan kata di depannya.') for a, b in ng], 'Bunpou ir1·10 Nのとき／ナAなとき／イAいとき', why, 't:' + k)
def node_item(R):
    k = R.choice(['N', 'na', 'i', 'V'])
    if k == 'N': w = R.choice(['雨[あめ]', '日曜日[にちようび]', '休[やす]み', '病気[びょうき]']); ok = 'なので'; ng = [('だので', 'tidak ada bentuk だので'), ('ので', 'nomina tak bisa langsung + ので'), ('のでは', 'salah')]; why = 'Nomina + なので.'; q = f'{w}（　）、会社[かいしゃ]へ 行[い]きません。'
    elif k == 'na': w = R.choice(['暇[ひま]', '元気[げんき]', '静[しず]か', '有名[ゆうめい]']); ok = 'なので'; ng = [('だので', 'tidak ada bentuk だので'), ('ので', 'na-adj tak bisa langsung + ので'), ('くので', 'salah')]; why = 'な-adj + なので.'; q = f'{w}（　）、この 店[みせ]を 選[えら]びました。'
    elif k == 'i': w = R.choice(['安[やす]い', '近[ちか]い', 'おいしい', '広[ひろ]い']); ok = 'ので'; ng = [('なので', 'い-adj tidak + な'), ('だので', 'tidak ada bentuk だので'), ('いので', 'い sudah ada pada kata sifat')]; why = 'い-adj + ので (tanpa な).'; q = f'{w}（　）、よく この 店[みせ]へ 行[い]きます。'
    else: w = R.choice(['雨[あめ]が 降[ふ]る', '時間[じかん]が ない', '用事[ようじ]が ある']); ok = 'ので'; ng = [('なので', 'kata kerja tidak + な'), ('だので', 'tidak ada bentuk だので'), ('のでは', 'salah')]; why = 'Kata kerja (bentuk biasa) + ので.'; q = f'{w}（　）、今日[きょう]は 出[で]かけません。'
    return mk(R, F(q), (ok, 'alasan sopan', why), [(a, 'salah', b + '.') for a, b, in ng], 'Bunpou ir2·3 S1ので、S2', why, 'n:' + k)

# ============================================================ jidoushi / tadoushi
JT = [('ドア', 'あ', 'く', 'あけて', 'あいて', '開', 'ドア'), ]
PAIRS = [('ドア', 'あいて', 'あけて', 'あいて います', 'あけて あります', 'terbuka', 'membuka'), ('窓[まど]', 'あいて', 'あけて', 'あいて います', 'あけて あります', 'terbuka', 'membuka'),
         ('ドア', 'しまって', 'しめて', 'しまって います', 'しめて あります', 'tertutup', 'menutup'), ('窓[まど]', 'しまって', 'しめて', 'しまって います', 'しめて あります', 'tertutup', 'menutup'),
         ('電気[でんき]', 'ついて', 'つけて', 'ついて います', 'つけて あります', 'menyala', 'menyalakan'), ('電気[でんき]', 'きえて', 'けして', 'きえて います', 'けして あります', 'padam', 'mematikan')]
def jita_item(R):
    n, j, t, jr, tr, jg, tg = R.choice(PAIRS); mode = R.choice(['A', 'B', 'C'])
    if mode == 'A':
        q = f'{n}が（　）。'; ok = jr; ng = [(t + ' います', f'transitif + います: ada pelaku yang sedang {tg}'), (j + ' あります', 'intransitif + あります tidak dipakai'), (t + ' みます', 'transitif + みます = mencoba; tidak cocok dengan が')]
        why = f'が + kata kerja intransitif + ています = keadaan ({jg}).'
    elif mode == 'B':
        q = f'いま、田中[たなか]さんが {n}を（　）。'; ok = t + ' います'; ng = [(j + ' います', 'を dengan intransitif tidak cocok'), (j + ' あります', 'intransitif + あります tidak dipakai'), (t + 'ました ばかり', 'salah')]
        ng = [(j + ' います', 'を + intransitif tidak cocok'), (j + ' あります', 'intransitif + あります tidak ada'), (t + ' ください', 'perintah untuk orang kedua; subjek 田中さん tidak cocok')]
        why = f'を + kata kerja transitif + ています = sedang {tg}.'
    else:
        q = f'だれかが {n}を（　）あります。'.replace('を（　）あります', 'を（　）') if False else f'{n}が（　）。（だれかが わざと した ことが わかります）'
        ok = tr; ng = [(jr, 'keadaan alami, tidak menyiratkan niat seseorang'), (j + ' あります', 'intransitif + あります tidak ada'), (t + ' います', 'transitif + います = sedang melakukan')]
        why = f'Transitif + てあります = hasil tindakan seseorang yang disengaja ({tg}).'
    return mk(R, F(q), (ok, why, why), [(a, 'bentuk lain', 'Salah: ' + b + '.') for a, b in ng], 'Bunpou ir1·12 自動詞・他動詞 / ir2·13 V-てあります', why, 'j:' + mode)

# ============================================================ templat tulisan tangan
def H(q, ok, ng, ref, why): return (q, ok, ng, ref, why)
HAND = [
 H('駅[えき]に（　）、電話[でんわ]して ください。', ('着[つ]いたら', 'jika sudah sampai', 'V-たら bisa diikuti permintaan (電話してください).'), [('着[つ]くと', 'begitu sampai', 'と tidak boleh diikuti permintaan/perintah.'), ('着[つ]けば', 'kalau bisa sampai', 'ば tidak dipakai dengan permintaan di klausa utama.'), ('着[つ]いても', 'meskipun sampai', 'ても = meskipun; artinya tidak cocok.')], 'ir2·7 ～たら、～', 'Klausa utama berupa permintaan → たら.'),
 H('春[はる]に（　）、桜[さくら]が 咲[さ]きます。', ('なると', 'jika (secara alami) menjadi', 'と = hubungan alami/pasti.'), [('なるのに', 'padahal menjadi', 'のに = berlawanan harapan; tidak cocok.'), ('なっても', 'meskipun menjadi', 'ても = meskipun; artinya berlawanan.'), ('なるほど', 'oh begitu / sejauh', 'tidak membentuk syarat.')], 'ir1·13 V-ると、～', 'Hubungan alami/hukum alam: と.'),
 H('A「あした 京都[きょうと]へ 行[い]きます。」\nB「京都[きょうと]（　）、清水寺[きよみずでら]が おすすめですよ。」', ('なら', 'kalau soal ...', 'なら = menanggapi topik yang diajukan lawan bicara.'), [('のに', 'padahal', 'のに = berlawanan harapan.'), ('ばかり', 'melulu', 'ばかり tidak menanggapi topik.'), ('ほど', 'sekitar / sebanyak', 'tidak menanggapi topik.')], 'ir2·4 Nなら、～', 'Menanggapi topik lawan bicara → なら.'),
 H('宿題[しゅくだい]は（　）、おわって いません。', ('まだ', 'masih / belum', 'まだ + V-ていません = belum ...'), [('すぐ', 'segera', 'すぐ tidak berpasangan dengan ～ていません.'), ('よく', 'sering', 'よく = sering; tidak cocok.'), ('もっと', 'lebih', 'もっと tidak cocok.')], 'ir2·8 もうV-ました／まだV-ていません', 'まだ + negatif = belum.'),
 H('お金[かね]が 百円[ひゃくえん]（　）ありません。', ('しか', 'hanya (dengan negatif)', 'しか selalu berpasangan dengan bentuk negatif.'), [('だけ', 'hanya', 'だけ dipakai dengan kalimat positif; negatif dengan ありません jadi tidak wajar.'), ('でも', 'bahkan', 'でも tidak membentuk arti "hanya".'), ('ばかり', 'melulu', 'ばかり = melulu; tidak cocok dengan ありません.')], 'ir2·9 Nしか＋negatif', 'Nしか + negatif = hanya N.'),
 H('この 部屋[へや]には 机[つくえ]が ひとつ（　）あります。', ('だけ', 'hanya', 'だけ dipakai dengan kalimat positif.'), [('しか', 'hanya (negatif)', 'しか harus diikuti negatif; ここは あります (positif).'), ('まで', 'sampai', 'tidak membentuk arti "hanya".'), ('から', 'dari', 'tidak cocok.')], 'ir2·9 Nだけ', 'Nだけ + positif = hanya N.'),
 H('友[とも]だちが わたしに 花[はな]を（　）。', ('くれました', 'memberi (kepada saya)', 'くれる = orang lain memberi kepada saya/pihak saya.'), [('あげました', 'saya memberi', 'あげる = saya/orang lain memberi kepada pihak luar; di sini yang menerima "saya".'), ('もらいました', 'menerima', 'もらう = subjeknya penerima; di sini subjek (友だち) adalah pemberi.'), ('さしあげました', 'memberi (hormat)', 'さしあげる = merendah kepada atasan; teman tidak perlu.')], 'ir1·17 【orang】が【benda】をくれます', 'Pemberi sebagai subjek, penerima = saya → くれる.'),
 H('わたしは 友[とも]だちに 日本語[にほんご]を 教[おし]えて（　）。', ('あげました', 'melakukan untuk teman', 'V-てあげる = melakukan sesuatu untuk orang lain.'), [('くれました', 'dilakukan untuk saya', 'subjek わたし adalah pelaku; くれる = orang lain berbuat untukku.'), ('もらいました', 'menerima kebaikan', 'もらう = subjek menerima; subjek わたし adalah pemberi.'), ('いただきました', 'menerima (hormat)', 'いただく = menerima dari atasan; tidak cocok.')], 'ir2·18 V-てあげます', 'わたし → 友だち: V-てあげます.'),
 H('母[はは]は わたしに セーターを 買[か]って（　）。', ('くれました', 'membelikan untuk saya', 'V-てくれる = orang lain berbuat kebaikan untuk saya.'), [('あげました', 'membelikan untuk orang lain', 'penerima kebaikan adalah saya.'), ('もらいました', 'menerima kebaikan', 'subjek 母 adalah pemberi, bukan penerima.'), ('あります', 'ada', 'tidak cocok.')], 'ir2·18 V-てくれます', 'Ibu → saya: V-てくれます.'),
 H('わたしは 友[とも]だち（　）宿題[しゅくだい]を 手伝[てつだ]って もらいました。', ('に', 'kepada / dari (pelaku kebaikan)', 'V-てもらう: pelaku kebaikan ditandai に.'), [('が', 'subjek', 'が menandai subjek; subjek sudah わたし.'), ('を', 'objek', 'を menandai objek; 宿題 sudah ber-を.'), ('へ', 'arah', 'へ = arah, bukan pelaku kebaikan.')], 'ir2·18 V-てもらいます', 'Pelaku kebaikan dengan もらう → に.'),
 H('天気予報[てんきよほう]に よると、あしたは 雨[あめ]が（　）。', ('降[ふ]るそうです', 'katanya akan hujan', 'V-るそうです = kabar yang didengar (hearsay).'), [('降[ふ]りそうです', 'tampaknya akan hujan', 'V-そう (stem) = kesan dari penglihatan, bukan kabar.'), ('降[ふ]るようです', 'sepertinya hujan', 'ようです = dugaan dari bukti; tidak cocok dengan "menurut ramalan".'), ('降[ふ]りたいです', 'ingin hujan', 'tidak cocok.')], 'ir1·13 V-そうです / ir2·5 Sって聞きました', 'Sumber informasi (天気予報によると) → bentuk kamus + そうです.'),
 H('空[そら]が 暗[くら]くて、今[いま]にも 雨[あめ]が（　）。', ('降[ふ]りそうです', 'tampaknya akan hujan', 'V-stem + そうです = tampak akan (penilaian dari penglihatan).'), [('降[ふ]るそうです', 'katanya hujan', 'bentuk kamus + そうです = kabar; tidak cocok dengan "いまにも".'), ('降[ふ]っています', 'sedang hujan', 'tidak cocok dengan "いまにも".'), ('降[ふ]ってほしいです', 'ingin hujan', 'tidak cocok.')], 'ir1·13 V-そうです', 'いまにも + stem そうです.'),
 H('合格[ごうかく]する（　）、毎日[まいにち] 夜[よる]おそくまで 勉強[べんきょう]して います。', ('ために', 'demi / agar', 'V-る ために = tujuan yang diusahakan sendiri.'), [('せいで', 'gara-gara', 'せいで = sebab buruk.'), ('ところで', 'omong-omong', 'tidak cocok.'), ('はずが', 'tidak mungkin', 'tidak cocok.')], 'ir2·18 V-るために、～', 'Tujuan (V-る ために).'),
 H('かぜを ひかない（　）、手[て]を よく 洗[あら]って います。', ('ように', 'supaya tidak', 'V-ない ように = supaya tidak ... (kondisi yang diusahakan).'), [('そうに', 'tampaknya', 'tidak cocok.'), ('ばかりに', 'hanya karena', 'tidak cocok.'), ('ところに', 'tepat ketika', 'tidak cocok.')], 'ir1·16 V-る／V-ないようにしています', 'Hal yang diusahakan agar tidak terjadi → ないように.'),
 H('毎日[まいにち] 練習[れんしゅう]した（　）、試験[しけん]に 落[お]ちました。', ('のに', 'padahal', 'のに = hasil berlawanan dengan harapan.'), [('ので', 'karena', 'ので = sebab-akibat yang wajar.'), ('から', 'karena', 'から = alasan; tidak cocok dengan hasil buruk yang tak diharapkan.'), ('ばかり', 'melulu', 'tidak cocok.')], 'ir2·16 Sても / 逆接', 'Hasil berlawanan dengan harapan → のに.'),
 H('あめが ふって いる（　）、きょうは うちに います。', ('ので', 'karena', 'ので = alasan.'), [('のに', 'padahal', 'のに = berlawanan; tidak masuk akal di sini.'), ('ように', 'supaya', 'tidak cocok.'), ('ては', 'kalau ... (negatif)', 'tidak cocok.')], 'ir2·3 S1ので、S2', 'Alasan → ので.'),
 H('この へやは 広[ひろ]い（　）、きれいです。', ('し', 'dan lagi', 'S1し、S2し = menyebut beberapa alasan/sifat.'), [('のに', 'padahal', 'tidak cocok: bukan kontras.'), ('ので', 'karena', 'ので menyatakan sebab; "luas → bersih" tidak sebab-akibat.'), ('ばかり', 'melulu', 'tidak cocok.')], 'ir2·2 Sし、～', 'Menumpuk alasan/sifat → し.'),
 H('ラーメンと カレーと（　）が 好[す]きですか。', ('どちら', 'yang mana (dua pilihan)', 'Memilih dari dua = どちら.'), [('どれ', 'yang mana (tiga atau lebih)', 'どれ untuk tiga pilihan atau lebih.'), ('どこ', 'di mana', 'untuk tempat.'), ('だれ', 'siapa', 'untuk orang.')], 'ir1·11 N1とN2と、どっちがいいですか', 'Dua pilihan → どちら.'),
 H('カレーより ラーメン（　）ほうが 好[す]きです。', ('の', 'bagian (yang)', 'N の ほうが = lebih ... (perbandingan).'), [('が', 'subjek', 'N が ほう tidak membentuk pola perbandingan.'), ('を', 'objek', 'tidak cocok.'), ('に', 'ke', 'tidak cocok.')], 'ir1·11 Nのほうがいいです', 'Nのほうが + A.'),
 H('この クラスで（　）日本語[にほんご]が 上手[じょうず]なのは だれですか。', ('いちばん', 'paling', 'いちばん + A = paling ...'), [('もっと', 'lebih (lagi)', 'もっと = lebih lagi; tidak ada kata "paling" di dalam kelompok.'), ('とても', 'sangat', 'とても tidak membandingkan kelompok.'), ('あまり', 'tidak begitu', 'あまり hanya dengan negatif.')], 'ir1·3 いちばん～です', 'Dalam kelompok → いちばん.'),
 H('あの みせは（　）にぎやかじゃ ありません。', ('あまり', 'tidak begitu', 'あまり + negatif.'), [('とても', 'sangat', 'とても + kalimat positif.'), ('たいてい', 'biasanya', 'たいてい = frekuensi; tidak cocok dengan sifat.'), ('よく', 'sering', 'よく = sering; tidak cocok.')], 'ir0·5 あまり V-ません', 'あまり + negatif = tidak begitu.'),
 H('（わたしの 近[ちか]くの かさを さして）「（　）かさは わたしのです。」', ('この', 'ini (dekat saya)', 'この + N = benda dekat pembicara.'), [('その', 'itu (dekat lawan bicara)', 'その = dekat lawan bicara.'), ('あの', 'itu (jauh dari keduanya)', 'あの = jauh dari keduanya.'), ('あれ', 'itu (kata ganti)', 'あれ tidak diikuti nomina.')], 'ir0·16 この／その／あのN', 'Dekat pembicara → この.'),
 H('（あいての 手に ある ペンを さして）「（　）ペンは いくらですか。」', ('その', 'itu (dekat lawan bicara)', 'その = dekat lawan bicara.'), [('この', 'ini', 'この = dekat pembicara.'), ('あの', 'itu (jauh)', 'あの = jauh dari keduanya.'), ('それ', 'itu (kata ganti)', 'それ tidak diikuti nomina.')], 'ir0·16 この／その／あのN', 'Dekat lawan bicara → その.'),
 H('（ずっと むこうに 見[み]える 山[やま]を さして）「（　）山[やま]は 富士山[ふじさん]です。」', ('あの', 'itu (jauh)', 'あの = jauh dari keduanya.'), [('この', 'ini', 'dekat pembicara.'), ('その', 'itu (dekat lawan bicara)', 'dekat lawan bicara.'), ('あれ', 'itu (kata ganti)', 'あれ tidak diikuti nomina.')], 'ir0·16 この／その／あのN', 'Jauh dari keduanya → あの.'),
  H('「すみません、この 漢字[かんじ]の 読[よ]み（　）を 教[おし]えて ください。」', ('かた', 'cara membaca', 'V-かた = cara melakukan; stem ます + かた.'), [('やすい', 'mudah', 'やすい adalah kata sifat, bukan "cara".'), ('すぎ', 'terlalu', 'すぎ = terlalu.'), ('にくい', 'sulit', 'にくい = sulit.')], 'ir1·9 V-方', 'V-stem + かた = cara melakukan.'),
 H('これは 日本語[にほんご]の 勉強[べんきょう]に（　）本[ほん]です。', ('いい', 'bagus (untuk)', 'V-るのに いい / Nに いい = bagus untuk ...'), [('ばかり', 'melulu', 'tidak cocok.'), ('たい', 'ingin', 'たい dipasang pada kata kerja.'), ('しか', 'hanya', 'しか butuh negatif.')], 'ir2·15 V-るのにいいです', 'Nに いい = bagus untuk N.'),
 H('おなかが いっぱいで、もう 何[なに]も（　）。', ('食[た]べられません', 'tidak bisa makan', 'なにも + negatif.'), [('食[た]べられます', 'bisa makan', 'なにも + positif tidak wajar.'), ('食[た]べたいです', 'ingin makan', 'bertentangan dengan "kenyang".'), ('食[た]べませんでした', 'tidak makan (lampau)', 'もう + lampau negatif tidak cocok dengan keadaan sekarang.')], 'ir0·17 何[なに]も V-ませんでした', 'なにも + bentuk negatif.'),
 H('A「どうして 遅[おく]れたんですか。」\nB「バスが 来[こ]なかった（　）です。」', ('ん', 'penjelas', '～んです = menjelaskan alasan.'), [('こと', 'hal', '～ことです tidak dipakai untuk memberi alasan.'), ('もの', 'barang', 'tidak cocok.'), ('はず', 'seharusnya', 'tidak cocok.')], 'ir1·14 ～んです①', 'Menjelaskan alasan → ～んです.'),
  H('「あした 試験[しけん]が あるので、今晩[こんばん]は 早[はや]く 寝[ね]（　）。」', ('なければ なりません', 'harus tidur', 'V-ない + ければ なりません = harus.'), [('なくても いいです', 'tidak perlu', 'artinya berlawanan.'), ('ては いけません', 'tidak boleh', 'artinya berlawanan.'), ('たばかりです', 'baru saja', 'tidak cocok.')], 'ir1·14 V-なければなりません', 'Keharusan → V-なければなりません.'),
 H('（「禁煙[きんえん]」の 標識[ひょうしき]の 前[まえ]で）ここで たばこを（　）。', ('吸[す]っては いけません', 'tidak boleh merokok', 'V-ては いけません = larangan.'), [('吸[す]っても いいです', 'boleh merokok', 'artinya berlawanan dengan tanda larangan.'), ('吸[す]わなければ なりません', 'harus merokok', 'tidak cocok.'), ('吸[す]いに 行[い]きます', 'pergi merokok', 'tidak cocok.')], 'ir2·10 V-てはいけません', 'Larangan → V-ては いけません.'),
 H('日本[にほん]へ 行[い]った（　）、富士山[ふじさん]に 登[のぼ]りたいです。', ('ら', 'jika/kalau', 'V-た + ら = kalau/setelah.'), [('て', 'dan', 'て = urutan, bukan syarat.'), ('ば', 'jika', 'V-た + ば tidak ada.'), ('と', 'begitu', 'V-た + と tidak ada.')], 'ir2·7 V-たら', 'V-た + ら.'),
 H('「ちょっと 重[おも]いですね。手伝[てつだ]いましょうか。」「ありがとうございます。（　）。」', ('お願[ねが]いします', 'tolong ya', 'Menerima tawaran: お願いします.'), [('いってきます', 'saya berangkat', 'dipakai saat berangkat dari rumah.'), ('いただきます', 'selamat makan / menerima', 'dipakai saat makan / menerima benda.'), ('ごちそうさまでした', 'terima kasih makanannya', 'dipakai setelah makan.')], 'ir1·10 V-ましょうか', 'Tawaran dibalas お願いします (terima).'),
 H('A「日本語[にほんご]が 上手[じょうず]ですね。」\nB「いいえ、まだ（　）です。」', ('まだまだ', 'masih jauh (merendah)', 'Merendah menjawab pujian.'), [('もう', 'sudah', 'もう = sudah; tidak merendah.'), ('すぐ', 'segera', 'tidak cocok.'), ('ぜひ', 'tentu saja', 'tidak merendah.')], 'ir0·10 Nですね', 'Merendah menjawab pujian: まだまだです.'),
 H('今日[きょう]は 休[やす]みです。（　）、どこへも 行[い]きません。', ('だから', 'oleh karena itu', 'だから = karena itu (di awal kalimat).'), [('ところが', 'namun', 'ところが = kontras; tidak cocok.'), ('それに', 'selain itu', 'それに = menambah informasi.'), ('では', 'kalau begitu', 'tidak cocok.')], 'ir1·3 ～ですから / ir1·14 S1。それで、S2', 'Hubungan sebab-akibat antar kalimat → だから.'),
 H('食[た]べ（　）、あとで 歯[は]を みがきます。', ('た あとで', 'setelah makan', 'V-た あとで.'), [('る あとで', 'setelah (kamus)', 'あとで dengan bentuk kamus salah.'), ('て あとで', 'te + あとで', 'tidak ada pola ini.'), ('ない あとで', 'tidak makan lalu', 'artinya tidak cocok.')], 'ir1·15 V-る前に／V-たあと', 'V-た あとで = setelah.'),
 H('「すみません、もう 少[すこ]し（　）話[はな]して いただけませんか。」', ('ゆっくり', 'pelan-pelan', 'ゆっくり = perlahan.'), [('きっと', 'pasti', 'きっと = pasti.'), ('たぶん', 'mungkin', 'たぶん = mungkin.'), ('ぜひ', 'sungguh-sungguh', 'ぜひ = harus coba.')], 'ir1·9 V-てもらえませんか', 'Meminta lawan bicara berbicara lebih pelan.'),
 H('友[とも]だちの 家[いえ]に 行[い]く（　）、おみやげを 買[か]います。', ('まえに', 'sebelum', 'V-る まえに = sebelum.'), [('あとで', 'setelah', 'あとで dengan V-る tidak wajar.'), ('ながら', 'sambil', 'ながら butuh stem.'), ('たら', 'jika', 'たら butuh bentuk た.')], 'ir1·15 V-る前に', 'V-る まえに = sebelum.'),
 H('ここに ごみを（　）ください。ごみばこは あちらです。', ('すてないで', 'jangan membuang', 'V-ないで ください = jangan.'), [('すてたら', 'kalau membuang', 'tidak cocok.'), ('すてました', 'sudah membuang', 'tidak cocok.'), ('すてるが', 'membuang tetapi', 'tidak cocok.')], 'ir1·15 V-ないでください', 'Larangan sopan → V-ないで ください.'),
 H('いくら（　）、わたしは あきらめません。', ('むずかしくても', 'meskipun sulit', 'Aても = meskipun A.'), [('むずかしいと', 'kalau sulit', 'と = kondisi alami.'), ('むずかしくて', 'sulit lalu', 'て = urutan.'), ('むずかしかった', 'dulu sulit', 'tidak cocok.')], 'ir2·16 Sても、～', 'Meskipun → ても.'),
 H('熱[ねつ]が あるので、今日[きょう]は 会社[かいしゃ]を 休[やす]んでも（　）。', ('いいでしょうか', 'bolehkah (sopan)', 'V-ても いいでしょうか = meminta izin dengan sopan.'), [('くださいませんか', 'tolong berikan', 'minta tindakan, bukan izin.'), ('いけません', 'tidak boleh', 'artinya berlawanan.'), ('ましょうか', 'mari / maukah saya', 'tidak cocok.')], 'ir1·14 V-てもいいでしょうか', 'Izin ke atasan: ～てもいいでしょうか.'),
 H('このくつは 古[ふる]いですが、とても（　）です。', ('じょうぶ', 'awet/kuat', 'じょうぶ = tahan lama.'), [('べんり', 'praktis', 'tidak cocok dengan くつ.'), ('ゆうめい', 'terkenal', 'tidak cocok.'), ('しずか', 'sepi', 'tidak cocok.')], 'ir1·3 ナAです', 'な-adj sesuai konteks (くつ).'),
]
def hand_item(R, i=None):
    q, ok, ng, ref, why = R.choice(HAND) if i is None else HAND[i]
    q = F(q) if '[' not in q else q
    return mk(R, q, ok, ng, 'Bunpou ' + ref, why, 'h:' + q[:20])

POTS = [('日本語[にほんご]が', '話[はな]す'), ('ひらがなが', '読[よ]む'), ('漢字[かんじ]が', '書[か]く'), ('車[くるま]が', '運転[うんてん]する'), ('納豆[なっとう]が', '食[た]べる'), ('一人[ひとり]で 電車[でんしゃ]に', '乗[の]る'), ('十[じゅう]キロ', '走[はし]る'), ('ここから 山[やま]が', '見[み]る')]
def pot_item(R):
    n, vd = R.choice(POTS); v = [x for x in VERBS if x.d == vd]
    v = v[0] if v else V(vd, 1 if not vd.endswith('る') else 1, '', [])
    if vd == '見[み]る': v = V('見[み]る', 2, 'melihat', [])
    if vd == '食[た]べる': v = [x for x in VERBS if x.d == vd][0]
    ok = v.pot()[:-1] + 'ます'; mis = [m[:-1] + 'ます' for m in v.mis_pot()]; R.shuffle(mis)
    ng = [(v.masu(), 'bentuk ます biasa', 'Bukan potensial; ' + n.rstrip('が') + ' sebagai objek kemampuan memakai bentuk potensial.'), (v.ta()[:-1] + 'ています' if False else v.te() + 'います', 'sedang melakukan', 'Tidak menyatakan kemampuan.'), (mis[0], 'bentuk potensial yang salah', 'Salah konjugasi potensial (G1: baris え + る, G2: られる).')]
    return mk(R, F('わたしは ' + n + '（　）。'), (ok, 'bisa ' + v.gl, 'Bentuk potensial: ' + ok), ng, 'Bunpou ir2·9 V-れます：可能形', 'Kemampuan = bentuk potensial (G1: baris え + る; G2: られる).', 'f:pot')

# ============================================================ perakitan
FAMS = [('verb', 0.32), ('part', 0.18), ('adj', 0.12), ('hand', 0.17), ('toki', 0.05), ('node', 0.04), ('jita', 0.04), ('ni', 0.03), ('ii', 0.02), ('pot', 0.03)]
def one(R, fam):
    for _ in range(40):
        try:
            if fam == 'verb': x = verb_frame(R)
            elif fam == 'part': x = part_item(R)
            elif fam == 'adj': x = adj_item(R)
            elif fam == 'hand': x = hand_item(R)
            elif fam == 'toki': x = toki_item(R)
            elif fam == 'node': x = node_item(R)
            elif fam == 'jita': x = jita_item(R)
            elif fam == 'ni': x = ni_iku(R)
            elif fam == 'pot': x = pot_item(R)
            else: x = ii_item(R)
        except (ValueError, AssertionError, IndexError, KeyError): continue
        if x: return x
    return None
def pool(n, seed=20261205):
    R = random.Random(seed); seen = set(); out = []
    names = [f for f, _ in FAMS]; w = [p for _, p in FAMS]
    while len(out) < n:
        fam = R.choices(names, w)[0]; x = one(R, fam)
        if not x: continue
        k = x['q'] + '|' + '|'.join(sorted(x['o']))
        if k in seen: continue
        seen.add(k); out.append(x)
    return out
if __name__ == '__main__':
    P = pool(40)
    for x in P[:40]: print(x['q'], '|', x['o'], x['a'], x['tag'])

# ============================================================ terapkan ke tryout.json
def fam_of(x):
    t = x['tag']
    if t.startswith('h:'): return 'hand'
    if t.startswith('p:'): return 'part'
    if t.startswith('a:'): return 'adj'
    if t.startswith('t:') or t.startswith('n:'): return 'tn'
    if t.startswith('j:'): return 'jita'
    return 'verb'
W_ = {'verb': .34, 'part': .20, 'adj': .14, 'hand': .20, 'tn': .06, 'jita': .06}
def apply(root):
    path = os.path.join(root, 'data/jft/tryout.json'); T = json.load(open(path, encoding='utf-8'))
    R = random.Random(20261205)
    big = pool(2600); byf = {}
    for x in big: byf.setdefault(fam_of(x), []).append(x)
    for v in byf.values(): R.shuffle(v)
    used_q = set(); ptr = {k: 0 for k in byf}; n_rep = 0
    def take(fam, tags_in_paket):
        L = byf[fam]
        for _ in range(len(L)):
            x = L[ptr[fam] % len(L)]; ptr[fam] += 1
            if x['q'] in used_q and ptr[fam] <= len(L): continue
            if x['tag'] in tags_in_paket: continue
            return x
        return L[ptr[fam] % len(L)]
    for p in T['paket']:
        tags = set()
        for i, q in enumerate(p['soal']):
            tgt = q.get('g') == 'bunpou' or q['sec'] == 'conv' and 'gs' in q or q['sec'] == 'vocab' and '同じ 意味' in q['q']
            if not tgt: continue
            fam = R.choices(list(W_), list(W_.values()))[0]
            x = take(fam, tags); tags.add(x['tag']); used_q.add(x['q'])
            y = copy.deepcopy(x); y['sec'] = q['sec']; y.pop('tag', None); y['g'] = 'bunpou'; y['pre'] = 'Bunpou: pilih yang paling tepat untuk melengkapi kalimat.'
            p['soal'][i] = y; n_rep += 1
    json.dump(T, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('diganti', n_rep, 'soal; q unik', len(used_q))
if __name__ == '__main__' and '--apply' in sys.argv:
    apply(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
