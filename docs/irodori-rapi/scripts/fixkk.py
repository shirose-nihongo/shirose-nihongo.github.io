import json, re, sys, glob
from janome.tokenizer import Tokenizer
T=Tokenizer()
def core(k):
    k=re.sub(r'（[^）]*）|\([^)]*\)','',k).replace('〜','').strip('／ ')
    return k.split('／')[0].strip()
def g_of(t):
    it=t.infl_type
    return 1 if it.startswith('五段') else 2 if it.startswith('一段') else 3 if it[:2] in ('サ変','カ変') else None
UNG_RE=re.compile(r'(ください|します|しました|ます|ません)$')
for f in sorted(glob.glob(sys.argv[1]+'/kosakata-*.json')):
    d=json.load(open(f)); log=[]
    for e in d:
        if e['jenis']!='KK': continue
        k=e['kata']
        m=re.match(r'^(.+?)／(.)$',k)
        if m: e['kata']=m.group(1); k=e['kata']
        c=core(k)
        if UNG_RE.search(c) and not c.endswith('ています'):
            e['jenis']='UNG'; e['pos']=[]; e.pop('grup',None); log.append('UNG:'+k); continue
        toks=list(T.tokenize(c))
        vt=[t for t in toks if t.part_of_speech.startswith('動詞')]
        if not vt and not re.search(r'(する|る|う|く|ぐ|す|つ|ぬ|ぶ|む|ない)$',c):
            e['jenis']='KB'; e['pos']=['KB']; e.pop('grup',None); log.append('KB:'+k); continue
        if re.search(r'(て|で)(いる|います|みる)$',c) and vt:
            g=g_of(vt[0])
            if g and g!=e.get('grup'): log.append(f'grup {k}:{e.get("grup")}->{g}'); e['grup']=g
    # resort
    ORDER=['KK','KB','KSい','KSな','KET','UNG']
    d.sort(key=lambda x:(x['bab'],ORDER.index(x['jenis']),x.get('grup',0) if x['jenis']=='KK' else 0))
    for i,x in enumerate(d,1): x['no']=i
    json.dump(d,open(f,'w'),ensure_ascii=False,indent=1)
    print(f.split('/')[-1],log)
