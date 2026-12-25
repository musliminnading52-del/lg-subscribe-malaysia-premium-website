import json
bad=[];n=0
for r in json.load(open('data/prices.json')):
    for svc,p in r['plans'].items():
        for k,v in p.items():
            if k=='outright': continue
            term=k[-1]; o=p.get('orig'+term); n+=1
            if o is None: bad.append((r['model'],svc,k,v,'no original')); continue
            exp={'combo':o-10,'off14':o-14,'off20':o-20,'early5':o-5,'special10':o-10}
            pre=k[:-1].rstrip('_')
            if pre in exp and v!=exp[pre]: bad.append((r['model'],svc,k,v,exp[pre]))
            if pre.startswith('q88') and abs(v-o*0.12)>1.01: bad.append((r['model'],svc,k,v,o*0.12))
            if pre in('trade','ohsem') and abs(v-o/2)>0.51: bad.append((r['model'],svc,k,v,o/2))
print(n,'prices checked,',len(bad),'mismatches'); [print(b) for b in bad]
