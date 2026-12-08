import json, re, sys
d=json.load(open(sys.argv[1])); outdir=sys.argv[2]
FORCE={
 'KB':['1つ','2つ','3つ','4つ','5つ','6つ','7つ','8つ','9つ','〜枚','第〜（第2）','第〜（第3木曜日）','〜両（9両）','約（約10分）','平和','生','健康','自然','つゆ','しゃぶしゃぶ','きらきら','ばんそうこう','別々','ゆば','ひらがな','（札幌ドーム）'],
 'KSな':['危険','普通'],
 'KK':['足りない','眠れない','違います','住んでいます'],
 'KET':['同じ','大きな','小さな','この','その','あの','うちの','どの','どんな','どういう','そんな','そのような','どのような','別の','ほかの','新しく','高く','早く','すごく','合わせて','歩いて','1人で','みんなで','家族で','ネットで','日本語で','テイクアウトで','ここで','いっしょに','はじめに','あとで','すぐに','〜までに','どうやって','どのぐらい','〜ぐらい','〜とか','それに','〜ずつ','何も','どこにも','そして','また','どこか','ほかに','それから','でも','じゃあ','ただ','確かに','そうすると','では','今から','先に','何か','その前に','何回も','あとは','それとも','前に','今日中に','もう1つ','それで','で','それと','それなら','それでは','いつまでも','何でも','いつでも','遅くまで','だれか','今でも','〜のみ（平日のみ）','一度に','こうやって','〜など','どれも','意外に','だから','〜だけ','〜において','〜について','〜に合わせて','だれでも','順番に','こうして','〜によって（年によって）','どんなふうに','例えば','だったら','それじゃあ','普通に','そうしたら','あとから','急に','もしかしたら','ですから','自由に','〜につき（30分につき）','〜ほど（30分ほど）','〜を中心に','ついでに','次に','どのように','全体的に','〜による','ほかにも','非常に','絶対に','おかげで','そのために','ただいま','できれば','できたら','よかったら','〜でよかったら','（どうぞ）よろしく','どうも'],
}
FORCE_UNG_IF_LAIN=True
inv={k:c for c,ks in FORCE.items() for k in ks}
ORDER=['KK','KB','KSい','KSな','KET','UNG']
LABEL={'KK':'Kata Kerja (動詞)','KB':'Kata Benda (名詞)','KSい':'Kata Sifat い (い形容詞)','KSな':'Kata Sifat な (な形容詞)','KET':'Kata Keterangan & Penghubung (副詞・接続詞など)','UNG':'Ungkapan (表現・あいさつ)'}
summary={}
for book,items in d.items():
    # merge stray one-char rows
    fixed=[]
    for e in items:
        if len(e['kata'])<=1 and fixed and fixed[-1]['page']==e['page'] and e['kata'] in 'たす':
            fixed[-1]['kata']+=e['kata']; fixed[-1]['kana']+=e['kana']; fixed[-1]['arti']=e['arti']; fixed[-1]['kelas']='UNG'; continue
        if e['kata'].startswith('（') and not e['arti'].strip(): continue
        fixed.append(e)
    res=[]; seen=set(); dup=0; grey=0
    for e in fixed:
        if e['grey']: grey+=1; continue
        key=(e['kata'],e['arti'].lower().rstrip('. '))
        if key in seen: dup+=1; continue
        seen.add(key)
        k=e['kata']; c=e['kelas']
        if k in inv: c=inv[k]
        elif c in ('LAIN','LAIN?','KKet'): c='KET' if c!='LAIN' or not re.search(r'(ます|ました|ません|です|でした|ください|しょう|ない|た|よ|ね|て|に|う)$',k.replace('）','').replace('（','')) else 'UNG'
        elif c=='KSな?': c='KB'
        if c=='KET' and re.search(r'(ます|ました|ません|です|でした|ください）?)$',k): c='UNG'
        x=dict(kata=k,kana=e['kana'],arti=e['arti'],contoh='',arti_contoh='',pos=[c] if c in ('KK','KB','KSい','KSな') else [],jenis=c,bab=e['bab'])
        if e.get('group'): x['grup']=e['group']
        if e.get('masu'): x['masu']=e['masu']
        if e.get('romaji'): x['romaji']=e['romaji']
        res.append(x)
    res.sort(key=lambda x:(x['bab'],ORDER.index(x['jenis'])))
    for i,x in enumerate(res,1): x['no']=i
    json.dump(res,open(f"{outdir}/kosakata-{book}.json",'w'),ensure_ascii=False,indent=1)
    from collections import Counter
    summary[book]=dict(total=len(res),grey_dibuang=grey,duplikat_dibuang=dup,per_jenis=Counter(x['jenis'] for x in res),per_bab=Counter(x['bab'] for x in res))
    print(book,summary[book])
json.dump(dict(summary=summary,LABEL=LABEL,ORDER=ORDER),open(f"{outdir}/_summary.json",'w'),ensure_ascii=False,indent=1,default=dict)
