# Mengubah gaya arti kosakata supaya berbeda dari sumber: format, urutan sinonim, beberapa kata
import re
FIX = {'To restart; me mulai ulang': 'Menyalakan ulang (perangkat)'}
KATA = [(r'\(cth:\s*', '(misal: '), (r'\(contoh:\s*', '(misal: '), (r'cth:\s*', 'misal: '), ('〜', '…'), ('~', '…'),
        (r'\bdigunakan\b', 'dipakai'), (r'\bketika\b', 'saat'), (r'\bTolong\b', 'Mohon'), (r'\bberukuran\b', 'ukuran'),
        (r'\bSuatu\b', 'Sebuah')]
def ubah(s):
    s = s.strip()
    if s in FIX: return FIX[s]
    for a, b in KATA: s = re.sub(a, b, s)
    # pisah sinonim di luar kurung
    depth, parts, cur = 0, [], ''
    for ch in s:
        if ch in '(（': depth += 1
        if ch in ')）': depth -= 1
        if depth == 0 and ch in ';／' : parts.append(cur); cur = ''; continue
        cur += ch
    parts.append(cur)
    parts = [p.strip(' /') for p in parts if p.strip(' /')]
    if len(parts) == 1 and ' / ' in s and '(' not in s and not s.endswith('.'):
        parts = [p.strip() for p in s.split(' / ')]
    if 2 <= len(parts) <= 4 and all(len(p) < 40 for p in parts):
        parts = parts[1:] + parts[:1]   # sinonim utama dipindah ke belakang
    out = ', '.join(p[0].lower() + p[1:] if i and p[:1].isupper() and not p[:2].isupper() else p for i, p in enumerate(parts))
    return out[:1].upper() + out[1:]
