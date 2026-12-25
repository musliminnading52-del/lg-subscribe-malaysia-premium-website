import pdfplumber,re,json,sys
STD=['orig5','orig7','outright','combo5','combo7','ohsem5','ohsem7','trade5','trade7']
BOT={1:['q88_8_5','q88_12_7'],2:['q88_6_5','q88_8_7'],3:['q88_6_5','q88_8_7','off20_5','off20_7','off14_5','off14_7'],
     4:['q88_6_5','q88_8_5','q88_8_7','q88_12_7','off14_5','off14_7'],5:['early5_5','early5_7'],6:['special10_5','special10_7']}
CAT={1:'water',2:'airpurifier',3:'washer',4:'fridge',5:'aircon',6:'tv'}
MODEL=re.compile(r'^(P?[A-Z0-9-]{4,}\.[A-Z0-9]{3,}|S3-[A-Z0-9]+\.[A-Z0-9]+)$')
rows={}
with pdfplumber.open(sys.argv[1]) as pdf:
    for n,pg in enumerate(pdf.pages,1):
        W=[w for w in pg.extract_words(x_tolerance=1.5,use_text_flow=True,extra_attrs=['non_stroking_color']) if not (w['text'].startswith('RM') and w['non_stroking_color'] and w['non_stroking_color'][0]>0.9 and len(w['non_stroking_color'])==1)]
        heads=sorted([w for w in W if w['text']=='Price' and w['top']>40],key=lambda w:(w['top'],w['x0']))
        # two header lines: evergreen table then promo table
        tops=sorted({round(w["top"]) for w in heads if any(v["text"]=="PV" and abs(v["top"]-w["top"])<2 for v in W)})
        t1=tops[0]; t2=[t for t in tops if t>t1+20][0]
        for ti,(top,end,labels) in enumerate([(t1,t2-30,STD),(t2,pg.height,BOT[n])]):
            cols=sorted([w for w in heads if abs(w['top']-top)<2],key=lambda w:w['x0'])
            assert len(cols)==len(labels),(n,ti,len(cols),len(labels))
            body=[w for w in W if top+3<w['top']<end]
            svc=[w for w in body if w['text'] in('Regular','Combine','Self','Warranty') or (w['text']=='Outright')]
            models=[w for w in body if MODEL.match(w['text'])]
            mid=lambda w:(w['top']+w['bottom'])/2
            for s in svc:
                m=min(models,key=lambda x:abs(mid(x)-mid(s)))
                line=[w for w in body if abs(mid(w)-mid(s))<2]
                label=' '.join(w['text'] for w in sorted(line,key=lambda w:w['x0']) if s['x0']-1<=w['x0']<cols[0]['x0']-8)
                key=m['text']
                r=rows.setdefault(key,{'model':key,'category':CAT[n],'page':n,'plans':{}})
                for w in line:
                    g=re.match(r'^RM([\d,]+)$',w['text'])
                    if not g: continue
                    i=min(range(len(cols)),key=lambda i:abs(cols[i]['x0']-w['x0']))
                    assert abs(cols[i]['x0']-w['x0'])<20,(n,key,w['text'],w['x0'],[c['x0'] for c in cols])
                    p=r['plans'].setdefault(label,{})
                    assert labels[i] not in p,(n,key,label,labels[i])
                    p[labels[i]]=int(g.group(1).replace(',',''))
            if ti==0:
                for m in models:
                    near=[w for w in body if abs(mid(w)-mid(m))<2 and w['x0']>m['x1']]
                    ch=[w['text'] for w in near if w['text'] in('All','DST','CE')]
                    col=' '.join(w['text'] for w in sorted(near,key=lambda w:w['x0']) if w['text'] not in('All','DST','CE') and w['x0']<m['x1']+60 and not w['text'].startswith('RM') and w['text'] not in('Regular','Combine','Self','Outright','Warranty','Service'))
                    if m['text'] in rows: rows[m['text']].update(channel=ch[0] if ch else None,variant=col)
json.dump(list(rows.values()),open('data/prices.json','w'),indent=1)
from collections import Counter
print(len(rows),Counter(r['category'] for r in rows.values()))
