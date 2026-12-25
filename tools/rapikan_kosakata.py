#!/usr/bin/env python3
"""Rapikan kosakata N5-N1: tulisan lazim (kana untuk ateji/kanji langka), bacaan gabungan, arti bocor/terpotong.

Posisi entri tidak berubah (= kunci progres k:<no>; kunci kv:<kata> tersimpan di kanji-kata dan tidak disentuh).
Tulisan/arti lama disimpan di "asli"/"asli_arti". Idempoten: python3 tools/rapikan_kosakata.py
"""
import re

from pindah_kanji import LV, baca, tulis

# lama=baru[/bacaan]. Tanpa /bacaan: bacaan = tulisan baru bila seluruhnya kana, selain itu bacaan lama.
TULIS = """印度=インド 印度尼西亜=インドネシア 泰=タイ 亜米利加=アメリカ 英吉利=イギリス 仏蘭西=フランス 独逸=ドイツ 瑞西=スイス
捏巴爾=ネパール 比律賓=フィリピン 越南=ベトナム 馬来西亜=マレーシア 土耳其=トルコ 濠太剌利=オーストラリア 新西蘭=ニュージーランド
加奈陀=カナダ 墨西哥=メキシコ 伯剌西爾=ブラジル 露西亜=ロシア 伊太利=イタリア 西班牙=スペイン 埃及=エジプト
お早う=おはよう 今日[×きょう]は=こんにちは 今晩は=こんばんは 左様なら=さようなら お休みなさい=おやすみなさい 有り難う=ありがとう
どう致しまして=どういたしまして 有り難う御座います=ありがとうございます 宜しく=よろしく 貴方=あなた 有る・在る=ある/ある 居る=いる
為る[1]=する[1]/する 為る[2]=する[2]/する 成る[1]=なる[1]/なる 成る[2]=なる[2]/なる 出来る=できる 出来る[1]=できる[1]/できる
出来る[2]=できる[2]/できる 此れ=これ 其れ=それ 彼れ=あれ 何れ[×いずれ]=どれ 此の=この 其の=その 彼の=あの 何の=どの
彼処=あそこ 此処=ここ 其処=そこ 何処=どこ 此方=こちら 何方=どちら 何方[×どちら]=どなた 何方も=どちらも 此方こそ=こちらこそ
此れから=これから 其れから=それから 然して=そして 亦=また 未だ=まだ 未だ未だ=まだまだ 迄=まで 迄に=までに 若し=もし
呉れる=くれる 貰う=もらう 一寸[1]=ちょっと[1]/ちょっと 一寸[2]=ちょっと[2]/ちょっと に就いて=について 下さい=ください 迚も=とても
屹度=きっと 御目出度う=おめでとう 羅馬字=ローマ字/ローマじ 空オケ=カラオケ 拉麺=ラーメン 饂飩=うどん 蕎麦=そば 天麩羅=てんぷら
咖哩ライス=カレーライス 珈琲=コーヒー 煙草=たばこ 林檎=りんご 蜜柑=みかん 塵=ごみ 硝子=ガラス 檸檬=レモン 鋤焼き=すき焼き
打つかる=ぶつかる 虐める=いじめる 煩い=うるさい お凸=おでこ 薬缶=やかん 御数=おかず 玩具=おもちゃ 吃驚=びっくり 可笑しい=おかしい
熟々=つくづく 躾=しつけ 揶揄う=からかう 巫山戯る=ふざける 呆れる=あきれる 凭れる[1]=もたれる[1]/もたれる 凭れる[2]=もたれる[2]/もたれる
軈て=やがて 碌に=ろくに 持て成す=もてなす 颯と=さっと 濯ぐ[1]=すすぐ[1]/すすぐ 濯ぐ[2]=すすぐ[2]/すすぐ お襁褓=おむつ
草臥れる=くたびれる 草臥れる[1]=くたびれる[1]/くたびれる 草臥れる[2]=くたびれる[2]/くたびれる 可燃塵=可燃ごみ/かねんごみ 資源塵=資源ごみ
粗大塵=粗大ごみ 塵袋=ごみ袋/ごみぶくろ 諄い=くどい 諄い[1]=くどい[1]/くどい 諄い[2]=くどい[2]/くどい 齧る=かじる
御負け[1]=おまけ[1]/おまけ 御負け[2]=おまけ[2]/おまけ 傾らか=なだらか 鈍々=のろのろ 抑々=そもそも 矢鱈=やたら 嘸=さぞ
じゃん拳=じゃんけん 相子=あいこ 彼奴=あいつ 呉々も=くれぐれも 呉れ呉れも=くれぐれも 宝籤=宝くじ/たからくじ 遣っ付ける=やっつける
胡麻を擂る=ごまをする 熟す=こなす 流石=さすが 遣り甲斐=やりがい 馬鹿馬鹿しい=ばかばかしい 有り触れた=ありふれた 馬鹿にする=ばかにする
気不味い=気まずい 御辞儀=お辞儀 御袋,お袋=お袋/おふくろ 強請る=ねだる 拗ねる=すねる 拗れる=こじれる 拗らせる=こじらせる
愈々=いよいよ 飛んでもない[1]=とんでもない[1]/とんでもない 飛んでもない[2]=とんでもない[2]/とんでもない 仕舞った=しまった
其れにも拘わらず=それにもかかわらず 所謂=いわゆる 如何にも=いかにも 如何なる=いかなる 如何ですか=いかがですか 有り得ない=あり得ない/ありえない
漸く=ようやく 凡そ=およそ 嘗て=かつて 散蒔く=ばらまく 小っぽけ=ちっぽけ 根刮ぎ=根こそぎ/ねこそぎ 柔んわり=やんわり 有り有り=ありあり
兎角=とかく 兎や角=とやかく 丸っきり=まるっきり 仕来り=しきたり 擽る=くすぐる 蕁麻疹=じんましん 気触れる=かぶれる 噎せる=むせる
抓る=つねる 摩る=さする 浮腫む=むくむ 痣=あざ 啜る=すする 掬う=すくう 毟る=むしる 蕩ける=とろける 萎びる=しなびる 藻掻く=もがく
足掻く=あがく 誤魔化す=ごまかす 彷徨う=さまよう 煌やか=きらびやか 間誤付く=まごつく 余所=よそ 嵌まる[1]=はまる[1]/はまる
嵌まる[2]=はまる[2]/はまる 嵌まる[3]=はまる[3]/はまる 型に嵌まる=型にはまる/かたにはまる 見窄らしい=みすぼらしい
ぶっきら棒=ぶっきらぼう 遣る瀬無い=やるせない 和気藹々=和気あいあい/わきあいあい 遣り繰り=やりくり 何でも彼んでも=何でもかんでも/なんでもかんでも
寄越す=よこす 外方を向く=そっぽを向く/そっぽをむく 惚気る=のろける 弄る=いじる 剥ぐ・剝ぐ=剥ぐ/はぐ 善し悪し・良し悪し=善し悪し/よしあし
戸締まり・戸締り=戸締まり/とじまり 仕舞い・御仕舞い=おしまい 反らす・逸らす=そらす/そらす 放って置く=放っておく/ほうっておく
御出掛け=お出かけ/おでかけ 御馳走様でした=ごちそうさまでした 頂きます。=いただきます 畏まりました=かしこまりました で御座います=でございます
一才・一歳=一歳/いっさい 九人=九人/きゅうにん 中断〈=中断/ちゅうだん
看護師・看護師さん=看護師さん/かんごしさん 駅員/駅員さん=駅員さん/えきいんさん 運転手/運転手さん=運転手さん/うんてんしゅさん
介護士/介護士さん=介護士さん/かいごしさん 医者・お医者さん=お医者さん/おいしゃさん"""

# Bacaan rusak/gabungan.
BACA = {"女房": "にょうぼう", "や": "や", "わくわく": "わくわく", "越南": "ベトナム", "手前": "てまえ", "年月": "としつき", "近づける": "ちかづける", "人気/じんき／にんき／ひとけ": "にんき",
        "若干": "じゃっかん", "後々": "あとあと", "執着": "しゅうちゃく", "粋": "いき", "見所": "みどころ", "手数": "てすう",
        "事業": "じぎょう", "所詮": "しょせん", "暴風雨": "ぼうふうう", "嫉む": "ねたむ", "長続き": "ながつづき", "余程": "よほど",
        "直に": "じかに", "声明": "せいめい", "万人": "ばんにん", "行き詰まる": "いきづまる", "見覚ましい": "めざましい"}
KM = {"齧る": "かじります", "毟る": "むしります", "抓る": "つねります", "遣っ付ける": "やっつけます", "胡麻を擂る": "ごまをすります"}
TULIS_BACA = {"見覚ましい": "目覚ましい"}

# Arti rusak / terpotong / tidak bermakna.
ARTI = {
    "ハンバーグ": "hamburger steak", "祈り": None, "発生": "terjadi; timbul (kejadian)", "彼奴": "dia; si itu (kasar)",
    "擦れ違う": "berpapasan; berselisih jalan", "煮える": "matang direbus; mendidih", "漏れる[2]": "bocor; terungkap (informasi)",
    "資源塵": "sampah daur ulang", "可燃塵": "sampah yang bisa dibakar", "生える": "tumbuh (tanaman, rambut)",
    "夫人": "nyonya; istri (orang terhormat)", "万一": "seandainya (keadaan darurat)", "体が持つ": "badan sanggup bertahan",
    "鍛える": "melatih; menempa", "飽く迄[2]": "sampai akhir; sebatas", "乗り": "semangat ikut suasana; keluwesan bergaul",
    "飛んでもない[2]": "sama sekali tidak; mustahil", "顔を出す": "hadir; mampir", "目がない": "sangat menyukai; tergila-gila",
    "口が軽い": "mudah membocorkan rahasia", "または": "atau", "御袋,お袋": "ibu (sebutan laki-laki)", "然も": "seakan-akan; begitu",
    "物好き": "orang yang rasa ingin tahunya aneh", "絡む[3]": "tersangkut; terkait; mencari gara-gara", "ピンからキリまで": "dari yang terbaik sampai terburuk",
    "辛口[1]": "rasa pedas; kering (minuman)", "辛党": "penggemar minuman keras", "啜る": "menyeruput", "三日坊主": "orang yang cepat bosan",
    "逆立ち": "berdiri dengan tangan (handstand)", "すらすら": "lancar; tanpa tersendat", "持って来い": "sangat cocok; ideal", "沿線": "daerah sepanjang jalur kereta",
    "ふらつく": "sempoyongan; goyah", "並びに": "serta; dan (formal)", "物々しい": "tampak gawat; penjagaan ketat", "依然として": "masih tetap; seperti sebelumnya",
    "軍事": "urusan militer", "強行": "memaksakan pelaksanaan", "抜け出す": "keluar; meloloskan diri", "舞う": "menari; melayang berputar",
    "くっきり": "dengan jelas; tegas", "霞む[2]": "menjadi kabur; samar", "取り調べ": "pemeriksaan; interogasi", "なあなあ": "kompromi asal beres; main mata",
    "狙う": "membidik; mengincar", "まめ": "rajin; telaten", "さばさば": "blak-blakan; lega", "喜怒哀楽": "emosi (senang, marah, sedih, gembira)",
    "ちくちく": "terasa menusuk-nusuk", "事によると": "bisa jadi; mungkin saja", "遠回り": "jalan memutar", "喉から手が出る": "sangat menginginkan",
    "足が早い": "cepat basi; cepat laku", "鰻登り": "naik terus dengan cepat", "犬猿の仲": "bermusuhan seperti anjing dan monyet",
    "一石二鳥": "sekali dayung dua pulau terlampaui", "さっぱり[3]": "sama sekali (tidak); segar", "赴任": "berangkat ke tempat tugas baru",
}
del ARTI["祈り"]

KANA = re.compile(r"^[ぁ-ヿー。\[\]0-9]+$")
F = r"(?:\[[^\]]*\])?"   # furigana di antara karakter
bersih = lambda s: re.sub(r"\[[^\]]*\]", "", s).strip("。 ")


def ganti_contoh(teks, lama, baru):
    """Ganti tulisan lama di contoh kalimat (termasuk bentuk konjugasi: cocokkan batang, okurigana tetap)."""
    a, b, ekor = bersih(lama).split("・")[0], bersih(baru), ""
    while len(a) > 1 and len(b) > 1 and a[-1] == b[-1] and KANA.match(a[-1]):
        a, b, ekor = a[:-1], b[:-1], a[-1] + ekor
    if a in b:   # hanya menambah お/さん: contoh lama sudah benar
        return teks
    pola = " ?".join(re.escape(c) + F for c in a)
    if ekor:   # hanya bila diikuti hiragana (有ります), bukan kata lain (有名)
        pola += r"(?= ?[ぁ-ヿ])"
    return re.sub(pola, b, teks)


def main():
    peta = {}
    for tok in TULIS.split():
        lama, baru = tok.split("=", 1)
        if "/" in lama:   # 駅員/駅員さん: garis miring bagian dari tulisan lama
            pass
        baru, _, baca_ = baru.partition("/")
        peta[lama] = (baru, baca_ or (bersih(baru) if KANA.match(baru) else None))
    kosa = {n: baca(f"kosakata-n{n}.json") for n in LV}
    kena, n_tulis, n_baca, n_arti = set(), 0, 0, 0
    for n in LV:
        for e in kosa[n]:
            lama = e.get("asli", e["kata"])
            baru, kana = peta.get(lama, (None, None))
            if lama in TULIS_BACA:
                baru = TULIS_BACA[lama]
            kana = BACA.get(lama, BACA.get(f"{lama}/{e['kana']}", kana))
            if baru:
                kena.add(lama)
                if e["kata"] != baru:
                    n_tulis += 1
                    e["asli"], e["kata"] = lama, baru
                    if e.get("contoh"):
                        e["contoh"] = ganti_contoh(e["contoh"], lama, baru)
                    if e.get("km"):
                        e["km"] = KM.get(lama) or ganti_contoh(e["km"], lama, baru).split("・")[0]
                        if "fm" in e:
                            e["fm"] = e["km"]
                    if lama in ("漸く", "如何なる"):   # bukan kata kerja: bentuk -masu rusak
                        for f in ("km", "fm", "ms"):
                            e.pop(f, None)
                    if "fr" in e:
                        e["fr"] = baru
            if kana and e["kana"] != kana:
                n_baca += 1
                e["kana"] = kana
            arti = ARTI.get(lama)
            if not arti and re.search(r" [぀-ヿ一-鿿]{3}", e["arti"]):   # teks halaman berikutnya bocor ke arti
                arti = re.sub(r"\s+[぀-ヿ一-鿿].*$", "", e["arti"])
            if arti and e["arti"] != arti:
                n_arti += 1
                e.setdefault("asli_arti", e["arti"])
                e["arti"] = arti
    for n in LV:
        tulis(f"kosakata-n{n}.json", kosa[n])
    print("tulisan", n_tulis, "bacaan", n_baca, "arti", n_arti, "| tak ditemukan:", sorted(set(peta) - kena))


if __name__ == "__main__":
    main()
