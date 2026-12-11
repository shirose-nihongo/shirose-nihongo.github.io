#!/usr/bin/env python3
"""Generate naskah voice bunpou JFT (data/bunpou-ir0.json) + N3 (data/bunpou-n3.json).
Satu naskah = satu generate. Hook unik per item, outro promo tetap, target <=40 dtk.
Jalankan dari root repo: python3 tools/bunpou-voice/gen_naskah.py   (TIDAK memanggil ElevenLabs)"""
import json, re, random, os
OUT = os.path.dirname(os.path.abspath(__file__))
OUTRO = "Mau latihan soalnya? Demo gratis ada di bio. Shirose Nihongo, belajar jadi gampang!"
MAX_SEC = 36
# Semua pembukaan (hook) MERIAH. Tag nada gaya eleven_v4, diputar supaya tiap hook tidak monoton.
HOOK_TONES = [("[excited]", "semangat tinggi, naik di kata pola"), ("[cheerful]", "ceria, senyum terdengar"),
              ("[energetic]", "cepat, bertenaga, seperti MC"), ("[upbeat]", "riang, ringan, antusias")]
TONE_INTI = ("[cheerful]", "tetap ceria tapi lebih tenang, jelas, tempo sedang")
TONE_CONTOH = ("[warm]", "hangat, pelan sedikit di kalimat Jepang supaya jelas")
TONE_OUTRO = ("[excited]", "meriah lagi, ajakan naik di 'Demo gratis ada di bio'")  # batas aman, plafon user 40 dtk

HOOKS = [
 "Stop scroll! {p} itu gampang kalau kamu tahu triknya.",
 "Kamu pasti pernah ketemu {p} di soal, kan?",
 "{p}. Kelihatan sepele, tapi sering bikin salah.",
 "Satu pola, satu menit paham: {p}.",
 "Jangan geser dulu, ini soal {p}.",
 "Kenapa {p} selalu bikin bingung?",
 "Rahasia lolos soal ujian: kuasai {p}.",
 "Ini dia si pola yang sering nongol, {p}.",
 "Cuma setengah menit buat paham {p}.",
 "Banyak yang keliru soal {p}. Kamu juga?",
 "Hayo, masih ingat arti {p}?",
 "Biar nggak salah lagi, dengerin {p} ini.",
 "Ada yang tahu bedanya {p} sama pola mirip lainnya?",
 "Bunpou hari ini: {p}. Simak ya!",
 "Pernah dengar {p} tapi nggak yakin pakainya?",
 "Bocoran materi: {p} sering dipakai orang Jepang.",
 "Nih, jurus kilat buat {p}.",
 "Kalau ketemu {p} di soal, jangan panik.",
 "Pola kecil, dampak besar: {p}.",
 "Siapa bilang {p} susah? Dengerin dulu.",
 "Catat nih! {p} wajib kamu kuasai.",
 "Ngobrol sama orang Jepang? Pola {p} bakal kepakai.",
 "Salah satu pola favorit penguji: {p}.",
 "Yuk bedah {p} dalam sekali napas.",
 "Eits, jangan lewatin {p} ini.",
 "Bayangin kamu lagi ujian, lalu muncul {p}. Siap?",
 "Kenalan sama {p} yuk!",
 "Tes cepat: kamu bisa pakai {p} nggak?",
 "Satu hal yang harus kamu tahu tentang {p}.",
 "Biasanya orang lupa soal {p}. Kita ingat-ingat lagi.",
 "Ayo naik level bareng {p}.",
 "Dengar baik-baik, ini penting: {p}.",
 "{p} lagi, {p} lagi? Tenang, ini penjelasan singkatnya.",
 "Kalau mau cepat paham, mulai dari {p}.",
 "Sering salah baca soal? Mungkin gara-gara {p}.",
 "Gimana cara pakai {p} dengan benar? Ini jawabannya.",
 "Hafal rumusnya, ketemu soalnya langsung jawab: {p}.",
 "Perhatian! Pola {p} bakal keluar lagi.",
 "Waktunya belajar {p}, simpel kok.",
 "Mau jawab soal lebih cepat? Pahami {p} dulu.",
 "Ini jebakan klasik di soal: {p}.",
 "Tanpa ribet, begini cara paham {p}.",
 "Jujur, kamu sering ketuker {p}, kan?",
 "Dalam hitungan detik, kamu akan paham {p}.",
 "Mulai hari ini, {p} bukan musuh lagi.",
 "Contoh nyata dulu ya, baru teorinya: {p}.",
 "Kalimat Jepang terdengar natural berkat {p}.",
 "Gara-gara pola ini banyak yang gagal: {p}.",
 "Pelan tapi pasti, kita kuasai {p}.",
 "Kamu belajar {p} dengan cara yang salah? Cek dulu.",
 "Ini bukan hafalan biasa, ini {p}.",
 "Bagi yang lagi siap-siap ujian, {p} nih.",
 "Satu pola lagi buat modal ujianmu: {p}.",
 "Kalau kamu ngerti ini, kamu ngerti {p}.",
 "Teman-teman, {p} itu penting banget lho.",
 "Hati-hati, {p} gampang disalahpakai.",
 "Lagi cari cara ingat {p}? Pas banget.",
 "Tebak-tebakan dulu: apa arti {p}?",
 "Ada pola yang bikin kalimatmu langsung terdengar pintar: {p}.",
 "Ingat satu kalimat ini, langsung paham {p}.",
 "Gas! Kita bahas {p} sekarang.",
]

def clean(s):
    s = re.sub(r'\[[^\]]*\]', '', s)            # buang ruby [furigana]
    s = s.replace('〜', '').replace('～', '').replace('~', '')
    s = re.sub(r'（[^）]*）|\([^)]*\)', '', s)    # buang keterangan kurung
    s = s.replace('【', '').replace('】', '').replace('：', ', ').replace('→', ' jadi ')
    s = re.sub(r'\bKSい\b', 'kata sifat i', s); s = re.sub(r'\bKSな\b', 'kata sifat na', s)
    s = re.sub(r'\bKB\d?\b', 'kata benda', s); s = re.sub(r'\bKK\b', 'kata kerja', s)
    s = re.sub(r'\s*[＋+]\s*', ' lalu ', s).replace('／', ', ').replace('/', ', ')
    s = re.sub(r'^(lalu\s+)+|(\s+lalu)+$', '', s.strip())
    s = re.sub(r'\s*(,\s*)+', ', ', s)
    s = re.sub(r'([A-Za-z])([\u3040-\u30ff\u4e00-\u9fff])', r'\1 \2', s)
    s = re.sub(r'([\u3040-\u30ff\u4e00-\u9fff])([A-Za-z])', r'\1 \2', s)
    s = re.sub(r'\s+,', ',', s)
    return re.sub(r'\s+', ' ', s).strip(' ・,;。')

def first_sentence(s):
    s = clean(s)
    m = re.split(r'(?<=[.!?])\s+', s)
    return m[0] if m else s

def est_sec(t):
    jp = len(re.findall(r'[぀-ヿ一-鿿]', t))
    idn = len(re.sub(r'[぀-ヿ一-鿿]', ' ', t).split())
    return idn / 2.6 + jp / 6.5

def endp(t):
    t = t.strip()
    return t if t[-1:] in '.?!' else t + '.'

def good_rumus(r):
    if not r or re.search(r'lalu\s+lalu|^jadi\b|,\s*,', r): return False
    return len(r.split()) >= 3 or bool(re.search(r'[\u3040-\u30ff\u4e00-\u9fff]{3,}', r))

def short_arti(a):
    a = clean(a)
    a = re.sub(r'\([^)]*\)', '', a).split(';')[0]
    return re.sub(r'\s+', ' ', a).strip(' .')

def build(it, i, tag):
    pola = clean(it['pola']) or clean(it['kata'])
    hook = HOOKS[i % len(HOOKS)].format(p=pola)
    arti = short_arti(it['arti'])
    if re.search(r'kata benda|kata kerja|kata sifat', arti): arti = ''
    penj = first_sentence(it['penjelasan'])
    rum = clean(it['rumus'][0]) if it.get('rumus') else ''
    cj = clean(it['contoh']); ac = clean(it['arti_contoh'])
    parts = {
        'hook': hook,
        'inti': (f"Artinya, {endp(arti)} " if arti else "") + endp(penj),
        'rumus': f"Rumusnya: {endp(rum)}" if good_rumus(rum) else '',
        'contoh': f"Contoh: {endp(cj)} Artinya, {endp(ac)}",
        'outro': OUTRO,
    }
    def join(p): return ' '.join(x for x in [p['hook'], p['inti'], p['rumus'], p['contoh'], p['outro']] if x)
    if est_sec(join(parts)) > MAX_SEC: parts['rumus'] = ''
    if est_sec(join(parts)) > MAX_SEC: parts['inti'] = f"Artinya, {endp(arti)}" if arti else endp(penj)
    text = join(parts)
    ht = HOOK_TONES[i % len(HOOK_TONES)]
    tagged = ' '.join(x for x in [ht[0] + ' ' + parts['hook'], TONE_INTI[0] + ' ' + parts['inti'],
        (parts['rumus'] and TONE_INTI[0] + ' ' + parts['rumus']), TONE_CONTOH[0] + ' ' + parts['contoh'],
        TONE_OUTRO[0] + ' ' + parts['outro']] if x)
    return {'id': f"{tag}-{i+1:03d}", 'pola': it['pola'], 'hook': hook, 'teks': text,
            'nada_hook': ht[0] + ' ' + ht[1], 'teks_eleven': tagged,
            'est_detik': round(est_sec(text), 1)}

def main():
    root = os.path.join(OUT, '..', '..')
    res = {}
    for tag, f in (('jft', 'data/bunpou-ir0.json'), ('n3', 'data/bunpou-n3.json')):
        d = json.load(open(os.path.join(root, f)))
        order = list(range(len(d)))
        # offset tag supaya hook JFT & N3 tak berpasangan sama; urut berdekatan selalu beda template
        out = []
        for i, it in enumerate(d):
            o = build(it, i + (7 if tag == 'n3' else 0), tag)
            o['id'] = f"{tag}-{i+1:03d}"
            if tag == 'jft':
                b = it.get('bab', 0); o['level'] = 'Nyuumon' if b <= 18 else 'Shokyuu 1' if b <= 36 else 'Shokyuu 2'; o['bab'] = b
            out.append(o)
        res[tag] = out
    json.dump(res, open(os.path.join(OUT, 'naskah.json'), 'w'), ensure_ascii=False, indent=1)
    allr = res['jft'] + res['n3']
    mx = max(r['est_detik'] for r in allr)
    print('JFT', len(res['jft']), 'N3', len(res['n3']), 'maks est detik', mx, 'rata', round(sum(r['est_detik'] for r in allr)/len(allr),1))
    hooks = [r['hook'] for r in allr]
    print('hook unik penuh:', len(set(hooks)), '/', len(hooks), '| template:', len(HOOKS))
    with open(os.path.join(OUT, 'NASKAH.md'), 'w') as m:
        m.write('# Naskah voice bunpou (DRAFT, belum dirender)\n\n')
        m.write('## Panduan nada (semua pembukaan MERIAH)\n\n| Bagian | Tag | Arahan |\n|---|---|---|\n')
        for t, a in HOOK_TONES: m.write(f'| Hook | `{t}` | {a} (diputar antar video) |\n')
        m.write(f'| Inti + rumus | `{TONE_INTI[0]}` | {TONE_INTI[1]} |\n| Contoh | `{TONE_CONTOH[0]}` | {TONE_CONTOH[1]} |\n| Outro | `{TONE_OUTRO[0]}` | {TONE_OUTRO[1]} |\n\nSatu take per naskah; teks yang dikirim ke ElevenLabs = baris `Eleven`.\n\n')
        for tag, t in (('jft', 'JFT (Irodori)'), ('n3', 'JLPT N3')):
            m.write(f'## {t} — {len(res[tag])} naskah\n\n')
            for r in res[tag]:
                m.write(f"**{r['id']}** · {r['pola']} · ~{r['est_detik']} dtk · nada hook: {r['nada_hook']}\n> Eleven: {r['teks_eleven']}\n\n")
main()
