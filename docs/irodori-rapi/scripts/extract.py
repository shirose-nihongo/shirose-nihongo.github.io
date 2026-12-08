import pdfplumber, re, json, sys
PDF="/root/.claude/uploads/7601b8f2-2f28-53d9-9f2f-c0c93520c6bc/a46b37c8-00________.pdf"
BOOKS={'ir0':(2,71),'ir1':(72,128),'ir2':(129,211)}
def fixcid(s):
    return re.sub(r'\(cid:(\d+)\)', lambda m: chr(int(m.group(1))+29+2) if 3<=int(m.group(1))<=95 else '', s)
def col(c): return tuple(round(x,2) for x in c) if isinstance(c,(list,tuple)) else c
out={}
p=pdfplumber.open(PDF)
for book,(a,b) in BOOKS.items():
    rows=[]
    for pn in range(a,b+1):
        pg=p.pages[pn-1]
        ws=pg.extract_words(extra_attrs=['size','non_stroking_color','fontname'],use_text_flow=True,x_tolerance=1.5)
        # footer bab
        foot=[w for w in ws if w['top']>790 and 'AvantGarde' in w['fontname']]
        ft=' '.join(w['text'] for w in foot)
        m=re.search(r'L(\d+)',ft)
        if not m: continue
        bab=int(m.group(1))
        hdr={w['text']:w['x0'] for w in ws if w['top']<160 and w['text'] in ('アクセント','ローマ字','Bahasa')}
        if 'Bahasa' not in hdr: continue
        if book=='ir0': xacc,xacc2,xind=195,300,412
        else: xacc,xacc2,xind=190,190,345
        body=[w for w in ws if 40<w['top']<790 and w['top']>hdr and True] if False else [w for w in ws if w['top']<790]
        # header y
        hy=max(w['top'] for w in ws if w['text']=='Bahasa')
        body=[w for w in body if w['top']>hy+8]
        # section markers
        secs=[(w['top'],w['text']) for w in body if w['size']>=14 and 'AvantGarde' in w['fontname']]
        anchors=[w for w in body if w['x0']<xacc and w['size']>=9.5 and w['size']<12.5 and col(w['non_stroking_color']) not in ((0,0,0,0),)]
        # group anchor words into rows by top
        grp=[w for w in body if w['x0']<xacc and re.fullmatch(r'［\d］',w['text'])]
        arows=[]
        for w in sorted(anchors,key=lambda w:(round(w['top']),w['x0'])):
            if arows and abs(arows[-1]['top']-w['top'])<4: arows[-1]['ws'].append(w)
            else: arows.append({'top':w['top'],'ws':[w]})
        arows=[r for r in arows if not ''.join(w['text'] for w in r['ws']).startswith(('【','.')) and not all(col(w['non_stroking_color']) in ((0,0,0.45,0),(1.0,),(0.5,)) for w in r['ws'])]
        # indo blocks
        iw=[w for w in body if w['x0']>=xind and w['size']>=7.5 and w['size']<12.5]
        lines=[]
        for w in sorted(iw,key=lambda w:(w['top'],w['x0'])):
            if lines and abs(lines[-1]['top']-w['top'])<3: lines[-1]['ws'].append(w)
            else: lines.append({'top':w['top'],'ws':[w]})
        blocks=[]
        for l in lines:
            if blocks and l['top']-blocks[-1][-1]['top']<=13.5: blocks[-1].append(l)
            else: blocks.append([l])
        assign={}
        for bl in blocks:
            c=(bl[0]['top']+bl[-1]['top'])/2+2
            if not arows: continue
            j=min(range(len(arows)),key=lambda j:abs(arows[j]['top']-c))
            if abs(arows[j]['top']-c)>20: continue
            assign.setdefault(j,[]).extend(bl)
        for i,r in enumerate(arows):
            top=r['top']; nxt=arows[i+1]['top'] if i+1<len(arows) else 790
            ws_=sorted(r['ws'],key=lambda w:w['x0'])
            kata=''.join(w['text'] for w in ws_)
            g=[w['text'][1] for w in grp if abs(w['top']-top)<5]
            group=int(g[0]) if g else None
            colors={col(w['non_stroking_color']) for w in ws_}
            grey=any(c in ((0,0,0,0.6),(0,0,0,0.45)) for c in colors)
            def grab(x0,x1,lo,hi):
                g=[w for w in body if x0<=w['x0']<x1 and lo<=w['top']<hi and w['size']>=7.5 and w['size']<12.5]
                g.sort(key=lambda w:(round(w['top']/3),w['x0']))
                return g
            acc=grab(xacc2,xind,top-6,nxt-6)
            accs=''.join(w['text'] for w in acc)
            rom=' '.join(w['text'] for w in grab(xacc,xacc2,top-6,nxt-6)) if book=='ir0' else ''
            ind=[w for l in assign.get(i,[]) for w in sorted(l['ws'],key=lambda w:w['x0'])]
            indt=fixcid(' '.join(w['text'] for w in ind))
            igrey=any(col(w['non_stroking_color']) in ((0,0,0,0.6),(0,0,0,0.45)) for w in ind)
            sec=None
            for sy,st in secs:
                if sy<top: sec=st
            rows.append(dict(group=group,bab=bab,page=pn,sec=sec,top=round(top),kata=fixcid(kata) if 'cid' in kata else kata,acc=accs,rom=rom,arti=indt,grey=grey,igrey=igrey,colors=[str(c) for c in colors]))
    out[book]=rows
    print(book,len(rows),sum(r['grey'] for r in rows))
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,indent=0)
