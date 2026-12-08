import json, re, sys
D='/home/user/shirose-nihongo.github.io/data/'; OUT=sys.argv[1]
meta={}
for f in ['kanji-n3','kanji-ir2','kanji-ir1','kanji-ir0','kanji-n4','kanji-n5']:
    for k in json.load(open(D+f+'.json')): meta[k['k']]=dict(on=k.get('on',''),kun=k.get('kun',''),a=k.get('a',''))
lvl={}
for f,l in [('kanji-n4','N4'),('kanji-n5','N5')]:
    for k in json.load(open(D+f+'.json')): lvl[k['k']]=l
BASIC=set(lvl)
N3=set(k['k'] for k in json.load(open(D+'kanji-n3.json')))
isk=lambda ch: '一'<=ch<='鿿'
JORD={'KK':0,'KB':1,'KSい':2,'KSな':2,'KET':3,'UNG':4}
JL={'KK':'KK','KB':'KB','KSい':'KS','KSな':'KS','KET':'LAIN','UNG':'LAIN'}
taught=set(); stats={}
for book in ['ir0','ir1','ir2']:
    vocab=json.load(open(f"{OUT}/kosakata-{book}.json"))
    first={}
    from collections import Counter
    freq=Counter(ch for v in vocab for ch in set(v['kata']) if isk(ch))
    ok=lambda ch: ch in BASIC or (book!='ir0' and ch in N3 and freq[ch]>=2)
    for v in vocab:
        for ch in v['kata']:
            if isk(ch) and ok(ch) and ch not in taught and ch not in first: first[ch]=v['bab']
    res=[]
    for ch,bab in sorted(first.items(),key=lambda x:(x[1],[i for i,v in enumerate(vocab) if ch in v['kata']][0])):
        ex=[v for v in vocab if ch in v['kata']]
        # prefer words whose kanji are all basic, then shorter
        ex.sort(key=lambda v:(JORD[v['jenis']], not all((not isk(c)) or c in BASIC or c in N3 for c in v['kata']), v['bab']>bab+2, len(v['kata'])))
        picked=[];per={}
        for v in ex:
            kk_=re.sub(r'［\d］','',v['kata'])
            if any(p['k']==kk_ for p in picked): continue
            j=JL[v['jenis']]+(str(v['grup']) if v['jenis']=='KK' and v.get('grup') else '')
            if per.get(j,0)>=3 or len(picked)>=8: continue
            per[j]=per.get(j,0)+1
            picked.append(dict(k=re.sub(r'［\d］','',v['kata']),r=v['kana'],a=v['arti'],j=j,bab=v['bab']))
        m=meta.get(ch,{})
        res.append(dict(bab=bab,n=0,k=ch,on=m.get('on',''),kun=m.get('kun',''),a=m.get('a',''),lv=lvl.get(ch,'N3'),c=picked))
    for i,r in enumerate(res,1): r['n']=i; r['no']=i
    taught|=set(first)
    json.dump(res,open(f"{OUT}/kanji-{book}.json",'w'),ensure_ascii=False,indent=1)
    from collections import Counter
    stats[book]=dict(total=len(res),N5=sum(r['lv']=='N5' for r in res),N4=sum(r['lv']=='N4' for r in res),N3=sum(r['lv']=='N3' for r in res),per_bab=dict(sorted(Counter(r['bab'] for r in res).items())))
    print(book,stats[book])
print('basic not covered:',''.join(sorted(BASIC-taught)))
json.dump(stats,open(f"{OUT}/_kanji_stats.json",'w'),ensure_ascii=False,indent=1)
