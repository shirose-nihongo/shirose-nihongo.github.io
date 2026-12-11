"""Furigana otomatis {漢字|よみ} untuk teks JP polos memakai janome (pure Python; alternatif fugashi).
Teks yang sudah berformat {..|..} tidak disentuh. Pakai: from furi_janome import furi"""
import re
from janome.tokenizer import Tokenizer
_T = Tokenizer()
KANJI = re.compile(r"[一-鿿々〆ヶ]")
RUBY = re.compile(r"\{[^|{}]+\|[^{}]+\}")
def hira(s): return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)
def ruby_word(surf, yomi):
    parts = re.findall(r"[一-鿿々〆ヶ]+|[^一-鿿々〆ヶ]+", surf)
    pat = "".join("(.+?)" if KANJI.match(p) else "(" + re.escape(hira(p)) + ")" for p in parts)
    m = re.fullmatch(pat, yomi)
    if not m: return "{%s|%s}" % (surf, yomi)
    return "".join("{%s|%s}" % (p, g) if KANJI.match(p) else p for p, g in zip(parts, m.groups()))
def _plain(t):
    out = []
    for w in _T.tokenize(t):
        s, y = w.surface, w.reading
        out.append(ruby_word(s, hira(y)) if KANJI.search(s) and y and y != "*" else s)
    return "".join(out)
LEX = {}  # istilah -> bacaan (diisi pemanggil dari kosakata bidang; menang atas janome)
def set_lex(d): LEX.clear(); LEX.update({k: v for k, v in d.items() if KANJI.search(k) and len(k) >= 2})
def _lex_split(t):
    if not LEX: return [(t, False)]
    rx = re.compile("|".join(re.escape(k) for k in sorted(LEX, key=len, reverse=True)))
    out, pos = [], 0
    for m in rx.finditer(t):
        if m.start() > pos: out.append((t[pos:m.start()], False))
        out.append((m.group(0), True)); pos = m.end()
    if pos < len(t): out.append((t[pos:], False))
    return out
def _seg(t):
    return "".join(ruby_word(s, LEX[s]) if hit else _plain(s) for s, hit in _lex_split(t))
def furi(t):
    if not KANJI.search(RUBY.sub("", t)): return t
    res, pos = [], 0
    for m in RUBY.finditer(t):
        res.append(_seg(t[pos:m.start()])); res.append(m.group(0)); pos = m.end()
    res.append(_seg(t[pos:]))
    return "".join(res)
if __name__ == "__main__": print(furi("お客様の予約管理を確認する。"))
