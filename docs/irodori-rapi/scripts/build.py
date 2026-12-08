import json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from bunpou_s1 import S1
from bunpou_s2 import S2
from bunpou_s0 import S0
OUT=sys.argv[1]; SRC=sys.argv[2]
os.makedirs(OUT+'/data',exist_ok=True)
strip=lambda s: re.sub(r'\[[^\]]*\]','',s)
kana=lambda s: re.sub(r'[一-鿿々]+\[([^\]]*)\]',r'\1',s)
BOOK={'ir0':'入門 (Nyumon)','ir1':'初級1 (Shokyu 1)','ir2':'初級2 (Shokyu 2)'}
# ---- bunpou json
for lv,src in [('ir0',S0),('ir1',S1),('ir2',S2)]:
    out=[];cnt={}
    for p in src:
        cnt[p['bab']]=cnt.get(p['bab'],0)+1
        c0=p['contoh'][0] if p['contoh'] else ('','')
        e=dict(no=p['bab']*100+cnt[p['bab']],pola=p['pola'],kata=strip(p['pola']),kana=kana(p['pola']),arti=p['arti'],asal='',
               penjelasan=p['penjelasan'],rumus=p['rumus'],note=p['note'],contoh=c0[0],arti_contoh=c0[1],bab=p['bab'],kk=[],
               contoh_lain=[dict(j=j,a=a) for j,a in p['contoh'][1:]])
        if p['tabel']: e['tabel']=p['tabel']
        out.append(e)
    json.dump(out,open(f'{OUT}/data/bunpou-{lv}.json','w'),ensure_ascii=False,indent=1)
    print('bunpou',lv,len(out))
# ---- copy kosakata/kanji
for lv in BOOK:
    for t in ['kosakata','kanji']:
        d=json.load(open(f'{SRC}/{t}-{lv}.json')); json.dump(d,open(f'{OUT}/data/{t}-{lv}.json','w'),ensure_ascii=False,indent=1)
# ---- markdown
def md_esc(s): return str(s).replace('|','／')
SECT=[('KK',1,'Kata Kerja Grup 1 (五段動詞)'),('KK',2,'Kata Kerja Grup 2 (一段動詞)'),('KK',3,'Kata Kerja Grup 3 (する・来る)'),
      ('KB',None,'Kata Benda (名詞)'),('KSい',None,'Kata Sifat い (い形容詞)'),('KSな',None,'Kata Sifat な (な形容詞)'),
      ('KET',None,'Kata Keterangan & Penghubung (副詞・接続詞など)'),('UNG',None,'Ungkapan (表現・あいさつ)')]
for lv,name in BOOK.items():
    d=json.load(open(f'{OUT}/data/kosakata-{lv}.json'))
    L=[f'# Kosakata Irodori {name}','',f'Total **{len(d)}** kata (kosakata referensi/abu-abu sudah dibuang). Tiap bab dipisah: Kata Kerja (Grup 1/2/3) → Kata Benda → Kata Sifat い/な → Keterangan → Ungkapan.','']
    babs=sorted({x['bab'] for x in d})
    L.append('| Bab | KK1 | KK2 | KK3 | KB | KSい | KSな | Ket. | Ungk. | Total |'); L.append('|---|---|---|---|---|---|---|---|---|---|')
    for b in babs:
        xs=[x for x in d if x['bab']==b]
        f=lambda j,g=None: sum(1 for x in xs if x['jenis']==j and (g is None or x.get('grup')==g))
        L.append(f"| {b} | {f('KK',1)} | {f('KK',2)} | {f('KK',3)} | {f('KB')} | {f('KSい')} | {f('KSな')} | {f('KET')} | {f('UNG')} | {len(xs)} |")
    for b in babs:
        L+=['',f'## Bab {b}']
        for j,g,title in SECT:
            xs=[x for x in d if x['bab']==b and x['jenis']==j and (g is None or x.get('grup')==g)]
            if not xs: continue
            L+=['',f'### {title} — {len(xs)}','','| No | Kata | Kana | Arti |','|---|---|---|---|']
            for x in xs:
                k=x['kata']+(f"（{x['masu']}）" if x.get('masu') else '')
                L.append(f"| {x['no']} | {md_esc(k)} | {md_esc(x['kana'])} | {md_esc(x['arti'])} |")
    open(f'{OUT}/KOSAKATA-{lv.upper()}.md','w').write('\n'.join(L)+'\n')
    kj=json.load(open(f'{OUT}/data/kanji-{lv}.json'))
    L=[f'# Kanji Irodori {name}','',f'Total **{len(kj)}** kanji (patokan level JFT A2 dasar: kanji JLPT N5+N4' + (', ditambah kanji N3 yang sering muncul di kosakata buku ini' if lv!='ir0' else '') + '). Kanji yang sudah diajarkan di buku sebelumnya tidak diulang. Contoh kata diambil dari kosakata buku ini, dikelompokkan KK (Grup 1/2/3) → KB → KS.','']
    JN={'KK1':'Kata Kerja G1','KK2':'Kata Kerja G2','KK3':'Kata Kerja G3','KK':'Kata Kerja','KB':'Kata Benda','KS':'Kata Sifat','LAIN':'Lainnya'}
    for b in sorted({x['bab'] for x in kj}):
        xs=[x for x in kj if x['bab']==b]
        L+=['',f'## Bab {b} — {len(xs)} kanji','','| No | Kanji | Lv | On | Kun | Arti | Contoh kata |','|---|---|---|---|---|---|---|']
        for x in xs:
            groups={}
            for c in x['c']: groups.setdefault(JN.get(c['j'],c['j']),[]).append(f"{c['k']}（{c['r']}）")
            ex='<br>'.join(f"**{g}:** "+'、'.join(v) for g,v in groups.items())
            L.append(f"| {x['n']} | **{x['k']}** | {x['lv']} | {md_esc(x['on'])} | {md_esc(x['kun'])} | {md_esc(x['a'])} | {ex} |")
    open(f'{OUT}/KANJI-{lv.upper()}.md','w').write('\n'.join(L)+'\n')
for lv,src in [('ir0',S0),('ir1',S1),('ir2',S2)]:
    name=BOOK[lv]
    L=[f'# Bunpou Irodori {name}','',('Dirangkum satu-satu dari slide 文法ノート di PPT resmi Irodori 入門 (menu Slide PPT, data/jft/ppt/ir0-XX). Penjelasan, contoh, dan tabel mengikuti slide; ditambah catatan kecil. Bab 1–2 tidak punya 文法ノート, jadi diisi ungkapan dasar.' if lv=='ir0' else 'Dirapikan dari catatan pribadi (rangkuman sendiri). Kanji yang hilang di file asli sudah dilengkapi, contoh ditulis ulang supaya natural dan pantas dipakai di kelas.')+' Di file ini furigana disembunyikan supaya mudah dibaca; versi JSON (data/) memakai format furigana repo `漢字[かんじ]`.',''] if True else None
    for b in range(1,19):
        ps=[p for p in src if p['bab']==b]
        if not ps: continue
        L+=['',f'## Bab {b}']
        for i,p in enumerate(ps,1):
            L+=['',f"### {b}.{i} {strip(p['pola'])} — {p['arti']}"]
            if p['penjelasan']: L+=['',strip(p['penjelasan'])]
            L+=['','**Rumus:**']+[f'- {strip(r)}' for r in p['rumus']]
            L+=['','**Contoh:**']+[f"- {strip(j)} — *{a}*" for j,a in p['contoh']]
            if p['note']: L+=['',f"> Catatan: {strip(p['note'])}"]
            for t in p['tabel'] or []:
                L+=['',f"**Tabel: {strip(t['j'])}**",'','| '+' | '.join(t['h'])+' |','|'+'---|'*len(t['h'])]
                L+=['| '+' | '.join(strip(c) for c in r)+' |' for r in t['r']]
                if t.get('c'): L+=['',f"_{strip(t['c'])}_"]
    open(f'{OUT}/BUNPOU-{lv.upper()}.md','w').write('\n'.join(L)+'\n')
print('ok')
