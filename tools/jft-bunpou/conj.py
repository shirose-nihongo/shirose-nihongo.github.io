"""Mesin konjugasi: verba berpenanda ruby (書[か]く). Bentuk dihitung, bukan diketik."""
import random
G1 = {'う': ('わ', 'い', 'え', 'お', 'っ'), 'く': ('か', 'き', 'け', 'こ', 'い'), 'ぐ': ('が', 'ぎ', 'げ', 'ご', 'い'), 'す': ('さ', 'し', 'せ', 'そ', 'し'),
      'つ': ('た', 'ち', 'て', 'と', 'っ'), 'ぬ': ('な', 'に', 'ね', 'の', 'ん'), 'ぶ': ('ば', 'び', 'べ', 'ぼ', 'ん'), 'む': ('ま', 'み', 'め', 'も', 'ん'), 'る': ('ら', 'り', 'れ', 'ろ', 'っ')}
class V:
    def __init__(s, d, g, gl, objs, tr=None):
        s.d, s.g, s.gl, s.objs = d, g, gl, objs   # d: bentuk kamus bermarkup; g: 1/2/3
    @property
    def base(s): return s.d[:-1]
    def _g1(s, i): return s.base + G1[s.d[-1]][i]
    def stem(s):
        if s.g == 2: return s.base
        if s.g == 3: return s.d[:-2] + 'し' if s.d.endswith('する') else '来[き]'
        return s._g1(1)
    def masu(s): return s.stem() + 'ます'
    def nai(s):
        if s.g == 2: return s.base + 'ない'
        if s.g == 3: return s.d[:-2] + 'しない' if s.d.endswith('する') else '来[こ]ない'
        if s.d[-1] == 'う': return s.base + 'わない'
        return s._g1(0) + 'ない'
    def _te(s, suf):
        if s.g == 2: return s.base + suf
        if s.g == 3: return (s.d[:-2] + 'し' + suf) if s.d.endswith('する') else '来[き]' + suf
        if s.d.endswith('行[い]く'): return s.base + 'っ' + suf
        e = s.d[-1]; r = G1[e][4]
        if e in 'くぐ': return s.base + 'い' + suf.replace('て', 'で') if e == 'ぐ' else s.base + 'い' + suf
        if e == 'す': return s.base + 'し' + suf
        if e in 'うつる': return s.base + 'っ' + suf
        return s.base + 'ん' + suf.replace('て', 'で').replace('た', 'だ')
    def te(s): return s._te('て')
    def ta(s): return s._te('た') if s.d[-1] != 'ぐ' else s.base + 'いだ'
    def ba(s):
        if s.g == 2: return s.base + 'れば'
        if s.g == 3: return s.d[:-2] + 'すれば' if s.d.endswith('する') else '来[く]れば'
        return s._g1(2) + 'ば'
    def pot(s):
        if s.g == 2: return s.base + 'られる'
        if s.g == 3: return s.d[:-2] + 'できる' if s.d.endswith('する') else '来[こ]られる'
        return s._g1(2) + 'る'
    def nakereba(s): return s.nai()[:-1] + 'ければ'
    def nakute(s): return s.nai()[:-1] + 'くて'
    def tara(s): return s.ta() + 'ら'
    def dic(s): return s.d if s.d != '来[く]る' else '来[く]る'
    # ---- salah konjugasi yang menggoda (hasil aturan kelompok lain)
    def mis_te(s, suf='て'):
        out = set()
        if s.g == 1:
            e = s.d[-1]
            for x in ['って', 'んで', 'いて', 'いで', 'して']:
                x2 = x.replace('て', suf) if suf != 'て' else x
                if suf == 'た': x2 = x.replace('て', 'た').replace('で', 'だ')
                out.add(s.base + x2)
            out.discard(s._te(suf) if suf == 'て' else s.ta())
        elif s.g == 2:
            for x in ['って', 'んで', 'いて']:
                x2 = x if suf == 'て' else x[:-1] + ('だ' if x.endswith('で') else 'た')
                out.add(s.base + x2)
        else:
            out.add(s.stem() + ('って' if suf == 'て' else 'った'))
        return sorted(out)
    def mis_nai(s):
        o = set()
        if s.g == 1:
            o |= {s._g1(1) + 'ない', s.d + 'ない'}
            if s.d[-1] == 'う': o.add(s.base + 'あない')
        elif s.g == 2: o |= {s.base + 'らない', s.d + 'ない', s.stem() + 'ない'}
        else: o |= {s.stem() + 'ない', s.d + 'ない'}
        o.discard(s.nai()); return sorted(o)
    def mis_ba(s):
        o = {s.d + 'ば', s.stem() + 'ば', s._g1(2) + 'れば' if s.g == 1 else s.base + 'ば', s.te() + 'ば'}
        o.discard(s.ba()); return sorted(o)
    def mis_nakereba(s): return sorted({s.nai()[:-1] + 'かれば', s.stem() + 'なければ', s.d + 'なければ', s.nai() + 'ければ'} - {s.nakereba()})
    def mis_tara(s): return sorted({x + 'ら' for x in s.mis_te('た')} | {s.d + 'たら', s.stem() + 'たら'} - {s.tara()})
    def mis_pot(s):
        if s.g == 2: return sorted({s.base + 'れる', s.d + 'れる', s.base + 'える'} - {s.pot()})
        return sorted({s._g1(0) + 'れる', s._g1(1) + 'られる', s.d + 'られる', s.base + 'れる' if s.g == 1 else s.stem() + 'れる'} - {s.pot()})
    # ---- tambahan: volisional, pasif, たり, なくちゃ
    def vol(s):
        if s.g == 2: return s.base + 'よう'
        if s.g == 3: return s.d[:-2] + 'しよう' if s.d.endswith('する') else '来[こ]よう'
        return s.base + G1[s.d[-1]][3] + 'う'
    def pas(s):
        if s.g == 2: return s.base + 'られる'
        if s.g == 3: return s.d[:-2] + 'される' if s.d.endswith('する') else '来[こ]られる'
        return s._g1(0) + 'れる'
    def tari(s): return s.ta() + 'り'
    def nakucha(s): return s.nai()[:-1] + 'くちゃ'
    def mis_vol(s):
        o = {s.d + 'よう', s.stem() + 'よう', s.base + 'おう' if s.g == 2 else s._g1(0) + 'よう', s.nai()[:-2] + 'おう' if s.g != 2 else s.base + 'ろう'}
        o.discard(s.vol()); return sorted(o)
    def mis_pas(s):
        o = {s.base + 'れる', s.stem() + 'れる', s.d + 'れる', s.base + 'あれる' if s.g == 1 else s.base + 'れる'}
        o.discard(s.pas()); return sorted(o)
    def mis_tari(s): return sorted({x + 'り' for x in s.mis_te('た')} | {s.d + 'り', s.stem() + 'り'} - {s.tari()})
    def mis_ta(s): return s.mis_te('た')
