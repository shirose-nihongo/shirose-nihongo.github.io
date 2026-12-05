import json, re, sys
from janome.tokenizer import Tokenizer
T=Tokenizer()
raw=json.load(open(sys.argv[1]))
ADJ_NA_LIKE=set()
def strip_acc(s): return s.replace('↓','').replace('○','').strip()
def core(k):
    k=re.sub(r'（[^）]*）|\([^)]*\)','',k)
    k=k.replace('〜','').replace('～','').strip('／ ')
    return k.split('／')[0].strip()
EXPR_END=('ます','ました','ません','ください','です','でした','ございます','か？','ね','よ','。','！','？','か','ましょう','ませんか','ましょうか')
def classify(r):
    k=r['kata']; c=core(k)
    if r.get('group'): return 'KK'
    if '（な）' in k or k.endswith('な）'): return 'KSな'
    if re.search(r'[？！。?!]',k) or re.search(r'[？！。]',r['arti'][-2:] if r['arti'] else ''): return 'UNG'
    if not c: return 'LAIN'
    toks=list(T.tokenize(c))
    pos=[t.part_of_speech.split(',') for t in toks]
    last=toks[-1]; lp=pos[-1]
    if c.endswith('する') or c.endswith('します'): return 'KK'
    if lp[0]=='動詞' and len(toks)<=3: return 'KK'
    if lp[0]=='形容詞' and c.endswith('い'): return 'KSい'
    if lp[0]=='名詞' and lp[1]=='形容動詞語幹' and len(toks)==1: return 'KSな?'
    if lp[0]=='副詞' and len(toks)==1: return 'KKet'
    if lp[0] in ('感動詞','接続詞','連体詞','助詞','助動詞'): return 'LAIN' if lp[0]!='感動詞' else 'UNG'
    if lp[0]=='名詞': return 'KB'
    if lp[0]=='動詞': return 'KK'
    return 'LAIN?'
out={}
for book,rows in raw.items():
    items=[]
    for r in rows:
        if not r['arti'] and items and items[-1]['_page']==r['page'] and not r['kata'].startswith('【'):
            p=items[-1]
            if r['kata'].startswith('（'): p['kata_ex']=r['kata']
            else: p['alt']=(p.get('alt','')+r['kata'])
            p['_accs'].append(r['acc'])
            continue
        if r['kata'].startswith('【'): continue
        items.append(dict(kata=r['kata'],acc=r['acc'],rom=r['rom'],arti=r['arti'],bab=r['bab'],sec=r['sec'],grey=r['grey'],group=r['group'],_page=r['page'],_accs=[r['acc']]))
    clean=[]
    for it in items:
        k=it['kata'].strip()
        alt=it.get('alt','')
        kk=k.rstrip('／').strip()
        masu=''
        if k.endswith('／') and alt: masu=alt
        elif '／' in k and book=='ir0' and re.search(r'ます$',k.split('／')[-1]): kk,masu=k.split('／',1)
        acc=strip_acc(it['acc'])
        kana=acc.split('／')[0] if acc else ''
        if not kana: kana=kk
        arti=re.sub(r'\s+',' ',it['arti']).replace(' ;',';').replace('( ','(').replace(' )',')').strip()
        arti=arti[:1].upper()+arti[1:] if arti else arti
        e=dict(kata=kk,kana=kana,arti=arti,bab=it['bab'],grey=it['grey'],group=it['group'],masu=masu,page=it['_page'],sec=it['sec'])
        if book=='ir0': e['romaji']=it['rom']
        e['kelas']=classify(dict(kata=kk,group=it['group'],arti=arti))
        clean.append(e)
    out[book]=clean
    from collections import Counter
    print(book,len(clean),'grey',sum(e['grey'] for e in clean),Counter(e['kelas'] for e in clean if not e['grey']))
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
