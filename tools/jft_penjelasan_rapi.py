#!/usr/bin/env python3
"""Ganti alasan template ("Tidak disebut." dst.) dengan alasan yang memuat arti opsi + petunjuk jawaban.
Aman diulang. Jalankan setelah jft_paket_baru.py / jft_*_jelas.py."""
import json, re
P='data/jft/tryout.json'
d=json.load(open(P,encoding='utf8'))
# opsi yang memang ada di teks/naskah, jadi perlu alasan khusus
KHUSUS={('ft28','ストレッチ'):'Tertulis di kalender (3 Juni), tapi bukan kelas yang perlu celemek.',
 ('ft28','歩き方'):'Tertulis di kalender (17 Juni), tapi bukan kelas yang perlu celemek.',
 ('ft29','201号室'):'Itu kamar yang piket bulan April, bukan tempat alat bersih-bersih.'}
n=0
def arti(o):
    a=(o.get('arti') or '').strip().rstrip('.')
    return f' ({a})' if a and a!=o['teks'] else ''
for p in d['paket']:
    for q in p['soal']:
        j=q.get('penjelasan') or {}
        ops=j.get('opsi') or []
        if len(ops)!=len(q['o']): continue
        b=ops[q['a']]
        petunjuk=(j.get('benar') or '').strip()
        if petunjuk and petunjuk[-1] not in '.。!?」': petunjuk+='.'
        for k,o in enumerate(ops):
            if k==q['a']: continue
            m=re.fullmatch(r'Salah: (Tidak disebut|Tidak tertulis|Tidak diminta|Tidak diumumkan|Tidak dilarang|gambar/kata yang lain|Tidak cocok|Tidak sesuai|Tidak masuk akal|Tidak menjawab)\.',o['kenapa'])
            if not m: continue
            t=f"“{o['teks']}”{arti(o)}"
            if (p['id'],o['teks']) in KHUSUS: r=KHUSUS[(p['id'],o['teks'])]
            else:
                x=m.group(1)
                awal={'Tidak disebut':f'{t} bukan informasi yang disampaikan percakapan untuk pertanyaan ini.',
                      'Tidak tertulis':f'{t} bukan keterangan yang tertulis untuk pertanyaan ini.',
                      'Tidak diminta':f'{t} tidak diminta.',
                      'Tidak diumumkan':f'{t} tidak diumumkan.',
                      'Tidak dilarang':f'{t} tidak dilarang.',
                      'gambar/kata yang lain':f"Ini {t}, sedangkan jawabannya “{b['teks']}”{arti(b)}.",
                      'Tidak cocok':f'{t} tidak cocok di sini.',
                      'Tidak sesuai':f'{t} tidak sesuai dengan isinya.',
                      'Tidak masuk akal':f'{t} tidak masuk akal di situasi ini.',
                      'Tidak menjawab':f'{t} tidak menjawab ucapan lawan bicara.'}[x]
                r=awal if x=='gambar/kata yang lain' or not petunjuk else f'{awal} Petunjuk jawaban: {petunjuk}'
            o['kenapa']='Salah: '+r; n+=1
json.dump(d,open(P,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('alasan diperbaiki:',n)
