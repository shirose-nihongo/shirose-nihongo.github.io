import json, re, sys, glob
from janome.tokenizer import Tokenizer
T=Tokenizer()
def core(k):
    k=re.sub(r'（[^）]*）|\([^)]*\)','',k).replace('〜','').strip('／ ')
    return k.split('／')[0].strip()
IRREG_2={'着る':2,'見る':2,'いる':2,'起きる':2,'できる':2,'借りる':2,'浴びる':2,'降りる':2,'足りる':2}
def guess(k):
    c=core(k)
    if re.search(r'(する|します|して|した)$',c): return 3,'sistem'
    if re.search(r'(来る|くる|来ます)$',c): return 3,'sistem'
    toks=[t for t in T.tokenize(c) if t.part_of_speech.startswith('動詞')]
    if not toks: return None,'?'
    t=toks[-1]; it=t.infl_type
    if it.startswith('五段'): return 1,'sistem'
    if it.startswith('一段'): return 2,'sistem'
    if it.startswith('サ変') or it.startswith('カ変'): return 3,'sistem'
    return None,'?'
for f in sorted(glob.glob(sys.argv[1]+'/kosakata-*.json')):
    d=json.load(open(f)); miss=[]; disagree=[]
    for e in d:
        if e['jenis']!='KK': continue
        g,src=guess(e['kata'])
        if e.get('grup'):
            if g and g!=e['grup']: disagree.append((e['kata'],e['grup'],g))
            continue
        if g: e['grup']=g
        else: miss.append(e['kata'])
    json.dump(d,open(f,'w'),ensure_ascii=False,indent=1)
    print(f.split('/')[-1],'tanpa grup:',miss,'| PDF vs janome beda:',disagree[:15])
