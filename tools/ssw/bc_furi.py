"""Furigana otomatis untuk sumber soal Building Cleaning (*.txt): kanji yang belum ber-ruby {漢字|よみ} diberi ruby
memakai tools/ssw/furigana_auto.py (fugashi + unidic-lite) lalu dikoreksi dengan daftar FIX istilah cleaning di bawah.
Teks yang sudah ber-ruby tidak berubah (idempoten). Tanpa fugashi: teks dikembalikan apa adanya + peringatan."""
import importlib.util, os, re, sys
H = os.path.dirname(os.path.abspath(__file__))
try:
    _argv, sys.argv = sys.argv, [sys.argv[0]]
    _s = importlib.util.spec_from_file_location("furigana_auto", os.path.join(H, "furigana_auto.py")); FA = importlib.util.module_from_spec(_s); _s.loader.exec_module(FA)
    sys.argv = _argv
except Exception as e:  # pragma: no cover
    sys.argv = _argv; FA = None; print("PERINGATAN: furigana otomatis mati (pip install fugashi unidic-lite):", e)
# koreksi bacaan istilah bidang (hasil analisis otomatis yang keliru untuk konteks pembersihan gedung)
FIX = [
    (r"\{目\|め\}\{皿\|さら\}|\{目皿\|[^}]*\}", "{目皿|めざら}"), (r"\{資\|し\}\{器材\|きざい\}|\{資器材\|[^}]*\}", "{資器材|しきざい}"),
    (r"\{自在\|じざい\}ぼうき", "{自在|じざい}ぼうき"), (r"\{汚物\|おぶつ\}\{入れ\|いれ\}", "{汚物入|おぶつい}れ"), (r"\{床\|とこ\}", "{床|ゆか}"),
    (r"\{幅木\|[^}]*\}", "{幅木|はばき}"), (r"\{巾木\|[^}]*\}", "{巾木|はばき}"), (r"\{雑巾\|[^}]*\}", "{雑巾|ぞうきん}"), (r"\{養生\|[^}]*\}", "{養生|ようじょう}"),
    (r"\{報連相\|[^}]*\}", "{報連相|ほうれんそう}"), (r"\{責任者\|[^}]*\}", "{責任者|せきにんしゃ}"), (r"\{何\|なん\}(を|が|も)", r"{何|なに}\1"),
    (r"\{後\|ご\}ろ", "{後|うし}ろ"), (r"\{後\|あと\}ろ", "{後|うし}ろ"), (r"\{方\|ほう\}\{法\|ほう\}", "{方法|ほうほう}"), (r"\{一\|いち\}\{度\|ど\}", "{一度|いちど}"),
    (r"\{角\|つの\}", "{角|かど}"), (r"\{表\|ひょう\}\{面\|めん\}", "{表面|ひょうめん}"), (r"\{上\|じょう\}\{部\|ぶ\}", "{上部|じょうぶ}"),
    (r"\{空\|そら\}(に|っぽ)", r"{空|から}\1"), (r"\{縁\|えん\}", "{縁|ふち}"), (r"(\d)\{日\|か\}", r"\1{日|にち}"), (r"\{報\|ほう\}\{連\|れん\}\{相\|[^}]*\}", "{報連相|ほうれんそう}"),
    (r"\{日本\|にっぽん\}", "{日本|にほん}"), (r"\{紙代\|しだい\}", "{紙代|かみだい}"), (r"\{翌朝\|よくちょう\}", "{翌朝|よくあさ}"),
    (r"\{床\|しょう\}", "{床|ゆか}"), (r"\{階\|きざはし\}", "{階|かい}"), (r"\{器用\|きよう\}", "{器|き}{用|よう}"),
    (r"\{柄\|がら\}", "{柄|え}"), (r"\{節\|ふし\}", "{節|せつ}"), (r"\{降\|ふ\}り", "{降|お}り"), (r"\{通\|かよ\}っ", "{通|とお}っ"),
    (r"\{角\|かく\}", "{角|かど}"), (r"\{所用\|しょよう\}", "{所|ところ}{用|よう}"), (r"\{行\|こう\}ごと", "{行|ぎょう}ごと"),
    (r"\{極細\|ごくぼそ\}", "{極細|ごくさい}"), (r"\{言\|ゆ\}(う|います)", r"{言|い}\1"), (r"\{正\|まさ\}しく", "{正|ただ}しく"),
    (r"\{水\|すい\}(で|を|が)", r"{水|みず}\1"),
    (r"\{脚立\|[^}]*\}", "{脚立|きゃたつ}"), (r"\{塩素\|[^}]*\}", "{塩素|えんそ}"), (r"\{酸性\|[^}]*\}", "{酸性|さんせい}"),
]
def furi(t):
    if FA is None or not isinstance(t, str): return t
    t = FA.furi(t)
    for a, b in FIX: t = re.sub(a, b, t)
    return t
